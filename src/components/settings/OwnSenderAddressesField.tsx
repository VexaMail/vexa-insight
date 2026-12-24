import { SETTINGS_LABEL_CLASS_NAME } from '@/constants/settings'
import type { OwnSenderEditorDialogProps } from './OwnSenderEditorDialogProps'

/** The addresses and ranges of a server, one per line. */
export function OwnSenderAddressesField({
  editor,
}: Readonly<OwnSenderEditorDialogProps>) {
  return (
    <div>
      <label
        htmlFor="own-sender-addresses"
        className={SETTINGS_LABEL_CLASS_NAME}
      >
        Addresses
      </label>
      <textarea
        id="own-sender-addresses"
        aria-describedby="own-sender-addresses-hint"
        required
        rows={5}
        spellCheck={false}
        value={editor.form.addresses}
        placeholder={'192.0.2.10\n2001:db8::/64'}
        className="border-input bg-background focus-visible:ring-ring w-full rounded-md border px-3 py-2 font-mono text-base shadow-sm transition-colors focus-visible:ring-1 focus-visible:outline-none sm:text-sm"
        onChange={(e) => {
          editor.setForm((prev) => ({ ...prev, addresses: e.target.value }))
        }}
      />
      <p
        id="own-sender-addresses-hint"
        className="text-muted-foreground mt-1.5 text-xs"
      >
        One IP address or CIDR range per line, IPv4 or IPv6. Hostnames are not
        accepted: anyone can point the reverse DNS of their own address at your
        name.
      </p>
    </div>
  )
}
