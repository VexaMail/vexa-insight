import { MAX_FILE_SIZE } from '@/utils/dmarc'

/**
 * Largest MIME part worth downloading, in encoded bytes: the report size limit
 * plus what base64 and its line breaks add (about 37%).
 */
export const MAX_ENCODED_PART_SIZE = Math.ceil(MAX_FILE_SIZE * 1.4)
