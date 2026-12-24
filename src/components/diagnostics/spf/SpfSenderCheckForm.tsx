import { Button } from '@/components/ui'
import { useSpfSenderForm } from '@/hooks/diagnostics'
import { SearchCheck } from 'lucide-react'
import { TextField } from '../generator/TextField'
import type { SpfSenderCheckFormProps } from './SpfSenderCheckFormProps'

/** The sender to check: its address and, when known, its MAIL FROM and HELO. */
export function SpfSenderCheckForm({
  domain,
  pending,
  onCheck,
}: Readonly<SpfSenderCheckFormProps>) {
  const { fields, setField, submit } = useSpfSenderForm(onCheck)
  return (
    <form
      className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]"
      onSubmit={submit}
    >
      <TextField
        id="spf-check-ip"
        label="Sending IP address"
        value={fields.ip}
        placeholder="192.0.2.10"
        onChange={setField('ip')}
      />
      <TextField
        id="spf-check-sender"
        label="Return-Path address (optional)"
        value={fields.sender}
        placeholder={`postmaster@${domain}`}
        onChange={setField('sender')}
      />
      <TextField
        id="spf-check-helo"
        label="HELO name (optional)"
        value={fields.helo}
        placeholder={domain}
        onChange={setField('helo')}
      />
      <Button
        type="submit"
        size="sm"
        variant="outline"
        disabled={pending || fields.ip.trim() === ''}
        className="border-primary/50 text-primary hover:bg-primary/10 hover:text-primary h-9 gap-2"
      >
        <SearchCheck aria-hidden className="h-4 w-4" />
        {pending ? 'Checking…' : 'Check sender'}
      </Button>
    </form>
  )
}
