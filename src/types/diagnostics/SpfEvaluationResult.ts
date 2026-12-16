/** An SPF result as RFC 7208 section 2.6 defines it. */
export type SpfEvaluationResult =
  'pass' | 'fail' | 'softfail' | 'neutral' | 'none' | 'permerror' | 'temperror'
