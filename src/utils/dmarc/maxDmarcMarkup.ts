import { MAX_DMARC_RECORDS } from './maxDmarcRecords'

/** Most `<` characters one report may hold: a full record uses about 60. */
export const MAX_DMARC_MARKUP = MAX_DMARC_RECORDS * 80
