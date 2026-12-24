import type { OwnSenderRowProps } from './OwnSenderRowProps'
import { RowActionButtons } from './RowActionButtons'

/** One own server: its name, its addresses and controls. */
export function OwnSenderRow({
  sender,
  actions,
  onEdit,
}: Readonly<OwnSenderRowProps>) {
  return (
    <li className="flex items-start justify-between gap-3 px-4 py-4">
      <div className="min-w-0">
        <p className="text-foreground text-sm font-medium">{sender.name}</p>
        <p className="text-muted-foreground mt-1 font-mono text-xs break-all">
          {sender.addresses.join(', ')}
        </p>
      </div>
      <RowActionButtons
        name={sender.name}
        busy={actions.busyId === sender.id}
        onEdit={onEdit}
        onDelete={() => {
          actions.askDelete({ id: sender.id, name: sender.name })
        }}
      />
    </li>
  )
}
