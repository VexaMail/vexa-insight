import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui'
import { History } from 'lucide-react'
import type { HistoryDialogButtonProps } from './HistoryDialogButtonProps'

/** A row's "History" button and the dialog it opens. */
export function HistoryDialogButton({
  label,
  title,
  description,
  children,
}: Readonly<HistoryDialogButtonProps>) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-9"
          aria-label={label}
        >
          <History />
          <span className="hidden sm:inline">History</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-card border-border flex max-h-[92dvh] max-w-xl flex-col gap-0 overflow-hidden p-0">
        <DialogHeader className="border-border border-b px-5 py-4 pr-12 text-left">
          <DialogTitle className="text-base">{title}</DialogTitle>
          <DialogDescription className="text-xs">
            {description}
          </DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {children}
        </div>
      </DialogContent>
    </Dialog>
  )
}
