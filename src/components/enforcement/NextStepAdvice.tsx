import type { NextStepAdviceProps } from './NextStepAdviceProps'
import { PctSimulationList } from './PctSimulationList'

/** The concrete next change, and what each rollout step would affect. */
export function NextStepAdvice({ step }: Readonly<NextStepAdviceProps>) {
  return (
    <div className="border-border mt-4 space-y-3 border-t pt-4">
      <div className="space-y-1">
        <h3 className="text-foreground text-sm font-semibold">
          {step.headline}
        </h3>
        <p className="text-muted-foreground text-sm">{step.detail}</p>
      </div>
      {step.simulations.length > 0 ? (
        <PctSimulationList simulations={step.simulations} />
      ) : null}
    </div>
  )
}
