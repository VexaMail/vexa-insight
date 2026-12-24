import { TwoFactorPanel } from '@/components/account'
import { PageContainer, PageHeader } from '@/components/shell'
import { getSession } from '@/services/auth'
import { hasTwoFactor } from '@/services/two-factor'
import { redirect } from 'next/navigation'

export const metadata = { title: 'Account' }

export const dynamic = 'force-dynamic'

export default async function AccountPage() {
  const session = await getSession()
  if (!session) redirect('/login')

  return (
    <PageContainer>
      <PageHeader
        title="Account"
        description={`How ${session.user.username} signs in.`}
      />
      <TwoFactorPanel
        initialStatus={hasTwoFactor(session.user.id) ? 'on' : 'off'}
      />
    </PageContainer>
  )
}
