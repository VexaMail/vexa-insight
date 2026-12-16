/**
 * How many PTR names one check resolves forward. The reverse zone belongs to
 * whoever controls the address, so its answer size is not trusted; ten is the
 * cap RFC 7208 puts on the names an SPF `ptr` evaluation may check.
 */
export const MAX_FORWARD_CONFIRMED_NAMES = 10
