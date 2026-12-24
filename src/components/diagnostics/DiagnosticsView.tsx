import { countActionableFindings, isDomainResolved } from '@/utils/diagnostics'
import { DiagnosticsHeader } from './DiagnosticsHeader'
import { DiagnosticsInPageLinks } from './DiagnosticsInPageLinks'
import { DiagnosticsTabNav } from './DiagnosticsTabNav'
import type { DiagnosticsViewProps } from './DiagnosticsViewProps'
import { DiagnosticsSummary } from './summary/DiagnosticsSummary'
import { DiagnosticsTabPanels } from './tabs/DiagnosticsTabPanels'
import { UnresolvedDomainNotice } from './UnresolvedDomainNotice'

/**
 * One domain's diagnostics: header, score and protocol tiles, then the tabs.
 * Every tab panel is rendered, so the PDF export prints all of them and a tab
 * link only switches which one shows, without another DNS run.
 */
export function DiagnosticsView(props: Readonly<DiagnosticsViewProps>) {
  const base = { domain: props.currentDomainName, query: props.query }
  const actionable = countActionableFindings(props.findings)

  return (
    <div className="flex flex-col space-y-6">
      <DiagnosticsInPageLinks />
      <DiagnosticsHeader {...props} />
      {!isDomainResolved(props.dns) || props.failedHosts.length > 0 ? (
        <UnresolvedDomainNotice
          domain={props.currentDomainName}
          failedHosts={props.failedHosts}
          isIncomplete={props.isIncomplete}
        />
      ) : null}
      <DiagnosticsSummary
        score={props.score}
        findings={props.findings}
        base={base}
        actionable={actionable}
      />
      <div className="print:hidden">
        <DiagnosticsTabNav base={base} />
      </div>
      <DiagnosticsTabPanels {...props} base={base} />
    </div>
  )
}
