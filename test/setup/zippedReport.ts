import { readFileSync } from 'node:fs'
import path from 'node:path'
import { buildZip } from './buildZip'

/** A zipped aggregate report for example.com with the given report id. */
export function zippedReport(reportId: string): Buffer {
  const xml = readFileSync(
    path.join(__dirname, '../fixtures/dmarc/aligned-dmarc-outcome.xml'),
    'utf8',
  ).replace(/<report_id>.*?<\/report_id>/, `<report_id>${reportId}</report_id>`)
  return buildZip([{ name: 'report.xml', content: Buffer.from(xml) }])
}
