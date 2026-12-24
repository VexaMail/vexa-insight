import type { ReactNode } from 'react'
import { CountryFlag } from './CountryFlag'

export function renderCountryFlagIcon(code: string): ReactNode {
  return <CountryFlag countryCode={code} />
}
