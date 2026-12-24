'use client'

import {
  AuthScreen,
  LoginCodeField,
  LoginErrorBanner,
  LoginPasswordField,
  LoginSubmitButton,
  LoginTrustPills,
  LoginUsernameField,
} from '@/components/login'
import { useLoginForm } from '@/hooks/login'
import { ShieldCheck } from 'lucide-react'

export default function LoginPage() {
  const form = useLoginForm()

  return (
    <AuthScreen
      eyebrow="Sign in"
      title="Welcome back"
      description="Sign in to your Vexa Insight console."
      icon={<ShieldCheck />}
      footer={<LoginTrustPills />}
    >
      <form action={form.formAction} className="space-y-4">
        <LoginErrorBanner state={form.state} />
        <LoginUsernameField value={form.username} onChange={form.setUsername} />
        <LoginPasswordField value={form.password} onChange={form.setPassword} />
        {form.state?.needsCode ? (
          <LoginCodeField inputRef={form.codeRef} />
        ) : null}
        <LoginSubmitButton isPending={form.isPending} />
      </form>
    </AuthScreen>
  )
}
