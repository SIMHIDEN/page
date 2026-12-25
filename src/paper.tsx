import type { ReactNode } from 'react'

type FoldedProps = { children: ReactNode; cuts?: ReactNode; over?: ReactNode }

/**
 * Draws half a paper-cut and its mirror image, the way a folded sheet is cut.
 * Both halves of the sheet come before any cuts, so no seam shows down the fold.
 */
export function Folded({ children, cuts, over }: FoldedProps) {
  return [children, cuts && <g fill="var(--fill)">{cuts}</g>, over].map((layer, i) => (
    <g key={i}>
      {layer}
      <g transform="scale(-1 1)">{layer}</g>
    </g>
  ))
}

export function Petals({ count, d, turn = 0 }: { count: number; d: string; turn?: number }) {
  return Array.from({ length: count }, (_, i) => (
    <path key={i} d={d} transform={`rotate(${(360 / count) * i + turn})`} />
  ))
}
