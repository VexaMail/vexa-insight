export type StoredFields = Partial<
  Record<
    | 'name'
    | 'status'
    | 'summary'
    | 'records'
    | 'domain'
    | 'checkedAt'
    | 'selector'
    | 'checks'
    | 'score'
    | 'recommendation'
    | 'dkimKeys'
    | 'verdict'
    | 'detail',
    unknown
  >
>
