import { Input } from '@/components/ui'
import { useIpSectionSearch } from '@/hooks/ips'
import { Search } from 'lucide-react'

/** Debounced search of the whole list by report id and organization. */
export function ReportsSearchInput({
  value,
  onChange,
}: Readonly<{ value: string; onChange: (value: string) => void }>) {
  const { text, handleChange } = useIpSectionSearch({
    value,
    onSearch: onChange,
  })

  return (
    <div className="relative flex-1">
      <Search
        className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
        aria-hidden="true"
      />
      <Input
        placeholder="Search by report ID or organization..."
        value={text}
        onChange={(e) => {
          handleChange(e.target.value)
        }}
        className="bg-card border-border h-10 pl-9"
      />
    </div>
  )
}
