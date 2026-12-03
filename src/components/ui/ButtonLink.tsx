import { Link, type LinkProps } from 'react-router'
import { primaryButton } from '@/components/ui/buttonStyles'

export function ButtonLink(props: Omit<LinkProps, 'className'>) {
  return <Link className={primaryButton} {...props} />
}
