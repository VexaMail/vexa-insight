export type UserDomainAccessFieldsProps = {
  domainMode: 'all' | 'selected'
  domainsInput: string
  onModeChange: (mode: 'all' | 'selected') => void
  onDomainsChange: (value: string) => void
}
