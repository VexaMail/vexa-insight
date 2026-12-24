import type Link from 'next/link'
import type { ComponentProps } from 'react'

export type ConsoleLinkProps = Omit<ComponentProps<typeof Link>, 'href'> & {
  readonly href: string
}
