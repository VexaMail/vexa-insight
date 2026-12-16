/**
 * Outcome of a completed forward-confirmed reverse DNS check: a PTR name
 * resolves back to the address, none does, or the address has no PTR. A
 * resolver failure is not an outcome; it leaves the last one in place.
 */
export const fcrdnsStatusEnum = ['confirmed', 'mismatch', 'no_ptr'] as const
