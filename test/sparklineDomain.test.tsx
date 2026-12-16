import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Sparkline } from '../src/components/ui/Sparkline'

const linePoints = (markup: string): number[] =>
  [...markup.matchAll(/\d+\.\d{2},(\d+\.\d{2})/g)].map((m) => Number(m[1]))

describe('Sparkline domain', () => {
  it('keeps a narrow band flat when anchored at zero', () => {
    const y = linePoints(renderToStaticMarkup(<Sparkline values={[98, 99]} />))
    expect(Math.abs((y[0] ?? 0) - (y[1] ?? 0))).toBeLessThan(1)
  })

  it('stretches a narrow band to the full height when fitted', () => {
    const y = linePoints(
      renderToStaticMarkup(<Sparkline values={[98, 99]} domain="fit" />),
    )
    expect([y[0], y[1]]).toEqual([30, 3])
  })

  it('draws a constant fitted series without dividing by zero', () => {
    const line = renderToStaticMarkup(
      <Sparkline values={[7, 7, 7]} domain="fit" />,
    )
    const bars = renderToStaticMarkup(
      <Sparkline values={[7, 7, 7]} domain="fit" kind="bars" />,
    )
    expect(line + bars).not.toMatch(/NaN|Infinity/)
  })
})
