/**
 * Ends an SPF evaluation with permerror or temperror from any depth, the way
 * RFC 7208 propagates both through include and redirect unchanged.
 */
export class SpfAbort extends Error {
  readonly result: 'permerror' | 'temperror'

  constructor(result: 'permerror' | 'temperror', message: string) {
    super(message)
    this.name = 'SpfAbort'
    this.result = result
  }
}
