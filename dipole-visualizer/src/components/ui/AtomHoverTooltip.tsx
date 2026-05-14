import { useMoleculeStore } from '../../store/moleculeStore.ts'

function formatNum(n: number) {
  return n.toFixed(3)
}

/** 좌상단 컨트롤(z-10) 위에 보이도록 하단 왼쪽에 표시 */
export function AtomHoverTooltip() {
  const hovered = useMoleculeStore((s) => s.hoveredAtom)

  if (!hovered) return null

  return (
    <div
      className="pointer-events-none absolute bottom-4 left-4 z-40 max-w-[280px] rounded-xl border border-white/15 bg-black/70 px-3 py-3 text-left text-sm text-white shadow-lg backdrop-blur-md"
      aria-live="polite"
    >
      <div className="mb-1 text-base font-bold">{hovered.element}</div>
      <div className="mb-1 text-white/90">전기음성도: {hovered.electronegativity.toFixed(2)}</div>
      <div className="font-mono text-xs text-white/85">
        좌표 (Å): ({formatNum(hovered.position.x)}, {formatNum(hovered.position.y)}, {formatNum(hovered.position.z)})
      </div>
    </div>
  )
}
