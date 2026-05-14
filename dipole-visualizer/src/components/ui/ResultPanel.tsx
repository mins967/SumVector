import { useMemo } from 'react'
import type { Atom, BondDipoleResult, Vector3D } from '../../types/index.ts'
import { useMoleculeStore } from '../../store/moleculeStore.ts'
import { useCountUp } from '../../lib/useCountUp.ts'
import { angleHueColor, extractBondAngles } from '../../lib/angleCalculator.ts'

const BOND_COLORS = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7']

function signed2(n: number) {
  const s = n >= 0 ? '+' : '-'
  return `${s}${Math.abs(n).toFixed(2)}`
}

function bondLabel(atoms: Atom[], fromId: string, toId: string) {
  const a = atoms.find((x) => x.id === fromId)
  const b = atoms.find((x) => x.id === toId)
  if (!a || !b) return `${fromId}–${toId}`
  return `${a.element}–${b.element}`
}

function directionHint(total: Vector3D, atoms: Atom[]) {
  const m = Math.sqrt(total.x * total.x + total.y * total.y + total.z * total.z)
  if (m < 0.05) return '비극성'
  // 가장 전기음성도 높은 원소를 δ- 방향 힌트로 표시(간단 휴리스틱)
  const top = [...atoms].sort((a, b) => b.electronegativity - a.electronegativity)[0]
  return top ? `δ- 방향: ${top.element}(${top.id}) 쪽` : 'δ- 방향: (알 수 없음)'
}

function BondCard({
  dipole,
  color,
  label,
}: {
  dipole: BondDipoleResult
  color: string
  label: string
}) {
  const x = useCountUp(dipole.vector.x)
  const y = useCountUp(dipole.vector.y)
  const z = useCountUp(dipole.vector.z)
  const m = useCountUp(dipole.magnitude)

  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-4">
      <div className="mb-2 flex items-center gap-2">
        <span className="h-3 w-3 rounded-full" style={{ background: color }} />
        <div className="text-sm font-medium text-white">{label}</div>
      </div>
      <div className="font-mono text-xs text-white/85">
        <div>
          μx: {signed2(x)} D&nbsp;&nbsp; μy: {signed2(y)} D
        </div>
        <div>μz: {signed2(z)} D</div>
        <div className="mt-2 text-sm text-white">|μ| = {m.toFixed(2)} D</div>
      </div>
    </div>
  )
}

export function ResultPanel() {
  const mol = useMoleculeStore((s) => s.selectedMolecule)
  const dipole = useMoleculeStore((s) => s.dipoleResult)
  const viewMode = useMoleculeStore((s) => s.viewMode)
  const isCustom = useMoleculeStore((s) => s.isCustomMolecule)

  const angleRows = useMemo(() => {
    const angles = extractBondAngles(mol)
    const map = new Map<string, { label: string; sumDeg: number; count: number }>()
    for (const ba of angles) {
      const pair = [ba.fromAtom, ba.toAtom].sort(
        (x, y) => x.element.localeCompare(y.element) || x.id.localeCompare(y.id),
      )
      const label = `${pair[0].element}–${ba.centerAtom.element}–${pair[1].element}`
      const prev = map.get(label)
      if (prev) {
        prev.sumDeg += ba.angleDeg
        prev.count += 1
      } else map.set(label, { label, sumDeg: ba.angleDeg, count: 1 })
    }
    return [...map.values()]
      .map((row) => {
        const deg = Math.round((row.sumDeg / row.count) * 10) / 10
        return {
          label: row.label,
          deg,
          count: row.count,
          color: angleHueColor(deg),
        }
      })
      .sort((a, b) => a.label.localeCompare(b.label))
  }, [mol])

  const muX = useCountUp(viewMode === 'bonds' ? 0 : dipole.totalVector.x)
  const muY = useCountUp(viewMode === 'bonds' ? 0 : dipole.totalVector.y)
  const muZ = useCountUp(viewMode === 'bonds' ? 0 : dipole.totalVector.z)
  const muMag = useCountUp(viewMode === 'bonds' ? 0 : dipole.magnitude)
  const exp = dipole.experimentalDipole
  const err = dipole.error

  return (
    <div className="h-full w-full overflow-hidden rounded-2xl border border-white/10 bg-black/30 backdrop-blur-md">
      <div className="border-b border-white/10 px-4 py-3">
        <div className="text-sm font-semibold text-white">결과</div>
        <div className="text-xs text-white/60">{viewMode === 'bonds' ? '모드 A: 결합 쌍극자' : '모드 B: 전체 모멘트'}</div>
      </div>

      <div className="max-h-[calc(100%-52px)] overflow-auto p-4">
        {isCustom && (
          <div className="mb-3 rounded-xl border border-yellow-300/20 bg-yellow-300/10 p-3 text-xs text-yellow-100/90">
            ⚠️ 쌍극자 값은 추정치입니다 (실험값 없음)
          </div>
        )}
        {viewMode === 'bonds' ? (
          <div className="space-y-3">
            {dipole.bondDipoles.map((bd, idx) => {
              const c = BOND_COLORS[idx % BOND_COLORS.length]
              const label = bondLabel(mol.atoms, bd.fromAtom, bd.toAtom)
              return <BondCard key={bd.bondId} dipole={bd} color={c} label={label} />
            })}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <div className="mb-2 text-sm font-medium text-white">전체 쌍극자 모멘트</div>
              <div className="font-mono text-xs text-white/85">
                <div>μx: {signed2(muX)} D</div>
                <div>μy: {signed2(muY)} D</div>
                <div>μz: {signed2(muZ)} D</div>
                <div className="my-3 h-px bg-white/10" />
                <div className="flex items-center justify-between text-sm text-white">
                  <span>|μ| = {muMag.toFixed(2)} D</span>
                  <span className="text-yellow-300">★</span>
                </div>
                {!isCustom && exp !== undefined && (
                  <>
                    <div className="mt-3 text-xs text-white/75">실험값: {exp.toFixed(2)} D</div>
                    {err !== undefined && <div className="text-xs text-white/75">오차: {err.toFixed(1)}%</div>}
                  </>
                )}
                <div className="my-3 h-px bg-white/10" />
                <div className="text-xs text-white/75">{directionHint(dipole.totalVector, mol.atoms)}</div>
              </div>
            </div>
          </div>
        )}

        {angleRows.length > 0 && (
          <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-4">
            <div className="mb-2 text-sm font-medium text-white">결합각</div>
            <div className="mb-2 h-px bg-white/10" />
            <ul className="space-y-2 text-sm">
              {angleRows.map((row) => (
                <li key={row.label} className="flex items-center justify-between gap-2 font-mono text-xs text-white/90">
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: row.color }} />
                    <span>{row.label}</span>
                  </span>
                  <span>
                    {row.deg.toFixed(1)}°{row.count > 1 ? ` (×${row.count})` : ''}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}

