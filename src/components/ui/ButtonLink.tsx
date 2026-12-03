import { Link, type LinkProps } from 'react-router'

export function ButtonLink({ className = '', ...props }: LinkProps) {
  return (
    <Link
      className={`inline-flex min-h-11 items-center justify-center rounded-md bg-board px-5 py-2.5 font-semibold text-white hover:bg-board-deep ${className}`}
      {...props}
    />
  )
}
