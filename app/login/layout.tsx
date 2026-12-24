import type { ChildrenProps } from '@/types/ui'

// The login page is a client component, where route segment config is
// ignored; this server layout forces request-time rendering so the CSP
// nonce applies.
export const dynamic = 'force-dynamic'

export default async function LoginLayout({ children }: ChildrenProps) {
  return children
}
