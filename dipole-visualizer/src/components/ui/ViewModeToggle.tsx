import { useMoleculeStore } from '../../store/moleculeStore.ts'

export function ViewModeToggle() {
  const viewMode = useMoleculeStore((s) => s.viewMode)
  const showDecomposed = useMoleculeStore((s) => s.showDecomposed)
  const autoRotate = useMoleculeStore((s) => s.autoRotate)
  const showBondAngles = useMoleculeStore((s) => s.showBondAngles)
  const setViewMode = useMoleculeStore((s) => s.setViewMode)
  const toggleDecomposed = useMoleculeStore((s) => s.toggleDecomposed)
  const toggleAutoRotate = useMoleculeStore((s) => s.toggleAutoRotate)
  const toggleBondAngles = useMoleculeStore((s) => s.toggleBondAngles)

  const tabBase =
    'flex-1 rounded-lg px-3 py-2 text-sm transition-colors border border-white/10 bg-white/5 hover:bg-white/10'
  const tabActive = 'bg-yellow-300/20 border-yellow-300/30 text-white'

  const checkBase =
    'flex items-center gap-2 rounded-lg border border-white/10 bg-black/25 px-3 py-2 text-sm text-white/90'

  return (
    <div className="rounded-xl border border-white/10 bg-black/35 backdrop-blur-md p-3">
      <div className="mb-2 text-xs font-medium text-white/70">시각화 모드</div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setViewMode('bonds')}
          className={`${tabBase} ${viewMode === 'bonds' ? tabActive : 'text-white/80'}`}
        >
          결합 쌍극자
        </button>
        <button
          type="button"
          onClick={() => setViewMode('total')}
          className={`${tabBase} ${viewMode === 'total' ? tabActive : 'text-white/80'}`}
        >
          전체 모멘트
        </button>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2">
        <label className={checkBase}>
          <input type="checkbox" checked={showDecomposed} onChange={toggleDecomposed} />
          성분 분해 표시
        </label>
        <label className={checkBase}>
          <input type="checkbox" checked={autoRotate} onChange={toggleAutoRotate} />
          자동 회전
        </label>
        <label className={checkBase}>
          <input type="checkbox" checked={showBondAngles} onChange={toggleBondAngles} />
          결합각 표시
        </label>
      </div>
    </div>
  )
}

