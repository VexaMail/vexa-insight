/** Who can fix the reverse DNS of an address, and how. */
export const PUBLIC_PTR_OWNER_ADVICE =
  'Whoever provides the address, usually the hosting company, sets its PTR record. Point it at the name the server uses, and give that name an A or AAAA record with the same address.'
