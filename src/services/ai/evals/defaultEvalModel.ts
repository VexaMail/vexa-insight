/**
 * Model the harness uses when none is given. Sonnet rather than Opus because a
 * prompt sweep takes many samples and the gateway lane may rate-limit the
 * larger model far sooner.
 */
export const DEFAULT_EVAL_MODEL = 'claude-sonnet-5' as const
