import 'flag-icons/css/flag-icons.min.css'
import type { CountryFlagProps } from './CountryFlagProps'

/**
 * A country's flag, served by the instance itself: an image from someone
 * else's server would tell it which countries are looked at.
 */
export function CountryFlag({ countryCode, title }: CountryFlagProps) {
  return (
    <span
      className={`fi fi-${countryCode.toLowerCase()} shrink-0`}
      {...(title
        ? { role: 'img', 'aria-label': title }
        : { 'aria-hidden': true })}
    />
  )
}
