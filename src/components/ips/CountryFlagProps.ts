export type CountryFlagProps = Readonly<{
  /** ISO 3166-1 alpha-2, in any letter case. */
  countryCode: string
  /** Left out when the country is named next to the flag. */
  title?: string
}>
