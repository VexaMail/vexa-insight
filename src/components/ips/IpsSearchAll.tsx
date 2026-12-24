import { Button, Input } from '@/components/ui'
import { IPS_TABLE_MAX_ROWS } from '@/constants/ips'
import Form from 'next/form'
import type { IpsSearchAllProps } from './IpsSearchAllProps'

/**
 * Searches every source on the server. Only there when the table holds a part
 * of them, since its own search and filters see no more than its rows.
 */
export function IpsSearchAll({
  search,
  matching,
  searchParams,
}: Readonly<IpsSearchAllProps>) {
  if (search === '' && matching <= IPS_TABLE_MAX_ROWS) return null
  const { days, from, to, cause } = searchParams
  const total = matching.toLocaleString('en-US')

  return (
    <Form
      action="/ips"
      className="glass-card flex flex-wrap items-center gap-3 p-4"
    >
      {Object.entries({ days, from, to, cause }).map(([name, value]) =>
        typeof value === 'string' ? (
          <input key={name} type="hidden" name={name} value={value} />
        ) : null,
      )}
      <p className="text-muted-foreground min-w-0 flex-1 basis-72 text-sm">
        {matching > IPS_TABLE_MAX_ROWS
          ? `The table holds the ${IPS_TABLE_MAX_ROWS.toLocaleString('en-US')} busiest of ${total} sources, and its search and filters look only at those.`
          : `Sources that match “${search}”: ${total}. Clear the search to see the others.`}
      </p>
      <Input
        key={search}
        type="search"
        name="q"
        defaultValue={search}
        aria-label="Search every source by address, hostname or sender"
        placeholder="Address, hostname or sender"
        className="w-full sm:w-64"
      />
      <Button type="submit" variant="outline">
        Search all
      </Button>
    </Form>
  )
}
