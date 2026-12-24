import { readDmarcTags } from '../../utils/dmarc-record/readDmarcTags'

export function getPublicDmarcPsdFlag(record: string): string | undefined {
  return readDmarcTags(record).get('psd')?.toLowerCase()
}
