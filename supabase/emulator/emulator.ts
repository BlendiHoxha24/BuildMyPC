// A local stand-in for Supabase, for tests only. It runs the real migrations on
// real Postgres (PGlite) and serves the parts of the API that the app uses, so
// supabase-js, the SQL functions and Row Level Security are all exercised.
// Passwords are kept in plain text and tokens are unsigned: never deploy this.
import { readdir, readFile } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'

const MIGRATIONS = new URL('../migrations/', import.meta.url)

// What Supabase provides before any migration runs.
const PLATFORM = `
  create role anon; create role authenticated; create role service_role;
  create schema auth;
  grant usage on schema auth, public to anon, authenticated;
  create table auth.users (
    id uuid primary key default gen_random_uuid(),
    email text unique, password text, raw_user_meta_data jsonb default '{}'
  );
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.user_id', true), '')::uuid $$;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant execute on functions to anon, authenticated;
`

const json = (body: unknown, status = 200) => Response.json(body, { status })
const base64 = (value: object) =>
  Buffer.from(JSON.stringify(value)).toString('base64url')

export interface User {
  id: string
  email: string
  password: string
  raw_user_meta_data: object
}

export async function createEmulator() {
  const db = new PGlite()
  await db.exec(PLATFORM)
  for (const file of (await readdir(MIGRATIONS)).sort()) {
    await db.exec(await readFile(new URL(file, MIGRATIONS), 'utf8'))
  }

  const userJson = ({ id, email, raw_user_meta_data }: User) => ({
    id,
    email,
    aud: 'authenticated',
    role: 'authenticated',
    app_metadata: {},
    user_metadata: raw_user_meta_data,
    created_at: new Date().toISOString(),
  })

  function session(user: User) {
    const expiresAt = Math.floor(Date.now() / 1000) + 3600
    const claims = { sub: user.id, exp: expiresAt, role: 'authenticated' }
    return {
      access_token: `${base64({ alg: 'HS256', typ: 'JWT' })}.${base64(claims)}.${base64({})}`,
      refresh_token: user.id,
      token_type: 'bearer',
      expires_in: 3600,
      expires_at: expiresAt,
      user: userJson(user),
    }
  }

  async function findUser(column: 'id' | 'email', value: unknown) {
    const { rows } = await db.query<User>(
      `select * from auth.users where ${column} = $1`,
      [value],
    )
    return rows[0]
  }

  function userIdOf(request: Request): string {
    const token = request.headers.get('authorization')?.split(' ')[1] ?? ''
    const payload = token.split('.')[1]
    if (!payload) return ''
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString()) as {
      sub?: string
    }
    return claims.sub ?? ''
  }

  /** Runs a query the way the API would for this user; '' is a visitor. */
  async function queryAs<T>(
    userId: string,
    sql: string,
    params: unknown[] = [],
  ) {
    return db.transaction(async (tx) => {
      await tx.query("select set_config('request.user_id', $1, true)", [userId])
      await tx.exec(`set local role ${userId ? 'authenticated' : 'anon'}`)
      return (await tx.query<T>(sql, params)).rows
    })
  }

  async function rpc(name: string, request: Request) {
    const args = (await request.json()) as Record<string, unknown>
    const names = Object.keys(args)
    if (![name, ...names].every((id) => /^[a-z_]+$/.test(id))) {
      return json({ message: 'Invalid name' }, 400)
    }
    const list = names.map((arg, i) => `${arg} => $${i + 1}`).join(', ')
    try {
      const [row] = await queryAs<{ result: unknown }>(
        userIdOf(request),
        `select public.${name}(${list}) as result`,
        Object.values(args),
      )
      // Postgres returns void as an empty string.
      return json(row?.result === '' ? null : row?.result)
    } catch (error) {
      const { message, code } = error as { message: string; code?: string }
      return json({ message, code }, code === '42501' ? 403 : 400)
    }
  }

  async function auth(path: string, url: URL, request: Request) {
    const hasBody = ['POST', 'PUT'].includes(request.method)
    const text = hasBody ? await request.text() : ''
    const body = JSON.parse(text || '{}') as Record<string, unknown>

    if (path === 'signup') {
      if (await findUser('email', body.email)) {
        return json(
          {
            code: 422,
            error_code: 'user_already_exists',
            msg: 'User already registered',
          },
          422,
        )
      }
      await db.query(
        'insert into auth.users (email, password, raw_user_meta_data) values ($1, $2, $3)',
        [body.email, body.password, body.data ?? {}],
      )
      return json(session((await findUser('email', body.email))!))
    }
    if (path === 'token') {
      const isRefresh = url.searchParams.get('grant_type') === 'refresh_token'
      const user = isRefresh
        ? await findUser('id', body.refresh_token)
        : await findUser('email', body.email)
      if (!user || (!isRefresh && user.password !== body.password)) {
        return json(
          {
            code: 400,
            error_code: 'invalid_credentials',
            msg: 'Invalid login credentials',
          },
          400,
        )
      }
      return json(session(user))
    }
    if (path === 'user') {
      const user = await findUser('id', userIdOf(request) || null)
      if (!user) return json({ msg: 'Not signed in' }, 401)
      if (request.method === 'PUT' && body.password) {
        await db.query('update auth.users set password = $1 where id = $2', [
          body.password,
          user.id,
        ])
      }
      return json(userJson(user))
    }
    if (path === 'logout' || path === 'recover') return json({})
    return json({ msg: 'Not found' }, 404)
  }

  async function handle(request: Request): Promise<Response> {
    const url = new URL(request.url)
    const [, area, , ...rest] = url.pathname.split('/')
    if (area === 'rest' && rest[0] === 'rpc') return rpc(rest[1] ?? '', request)
    if (area === 'auth') return auth(rest.join('/'), url, request)
    return json({ message: 'Not found' }, 404)
  }

  return {
    db,
    queryAs,
    session,
    findUser,
    handle,
    fetch: ((input, init) => handle(new Request(input, init))) as typeof fetch,
    makeAdmin: (email: string) =>
      db.query(
        "update public.profiles set role = 'admin' where id = (select id from auth.users where email = $1)",
        [email],
      ),
  }
}
