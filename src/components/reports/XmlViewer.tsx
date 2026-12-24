import { MAX_XML_VIEW_CHARS, MAX_XML_VIEW_LINES } from '@/constants/reports'
import { splitXmlLines } from '@/utils/reports'
import { XmlLineRow } from './XmlLineRow'
import type { XmlViewerProps } from './XmlViewerProps'

/**
 * Read-only, syntax-coloured view of the report XML. Plain DOM rather than an
 * embedded editor: the editor mounted inside a <details> mis-measured itself,
 * which is what put a stray input box over the document and made scrolling skip
 * lines.
 */
export function XmlViewer({ rawXml }: Readonly<XmlViewerProps>) {
  const lines = splitXmlLines(rawXml.slice(0, MAX_XML_VIEW_CHARS))
  const isClipped =
    rawXml.length > MAX_XML_VIEW_CHARS || lines.length > MAX_XML_VIEW_LINES

  return (
    <>
      {isClipped ? (
        <p className="text-muted-foreground mb-2 text-sm">
          Only the first part of this report is shown. Download it to see the
          rest.
        </p>
      ) : null}
      <div
        role="region"
        aria-label="Report XML"
        tabIndex={0}
        className="border-border bg-muted/50 focus-visible:ring-ring max-h-[600px] overflow-auto rounded-md border focus-visible:ring-2 focus-visible:outline-none"
      >
        <pre className="w-max min-w-full py-3 font-mono text-[13px] leading-5">
          {lines.slice(0, MAX_XML_VIEW_LINES).map((line) => (
            <XmlLineRow key={line.number} line={line} />
          ))}
        </pre>
      </div>
    </>
  )
}
