/** The DMARC tags that carry a policy, as named in validation messages. */
export const policyTagLabels: ReadonlyMap<string, string> = new Map([
  ['p', 'policy'],
  ['sp', 'subdomain policy'],
  ['np', 'policy for non-existent subdomains'],
])
