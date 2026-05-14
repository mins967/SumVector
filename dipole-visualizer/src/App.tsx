import { useEffect, useState } from 'react'
  import { MoleculeViewer } from './components/viewer/MoleculeViewer'
import { MoleculeSelector } from './components/ui/MoleculeSelector'
import { MoleculeSearch } from './components/ui/MoleculeSearch'
import { ViewModeToggle } from './components/ui/ViewModeToggle'
import { ResultPanel } from './components/ui/ResultPanel'
import { InfoTooltip } from './components/ui/InfoTooltip'
import { PanelShell } from './components/ui/PanelShell'
import { useMediaQuery } from './lib/useMediaQuery'
import { extractBondAngles } from './lib/angleCalculator.ts'
import { molecules } from './data/molecules.ts'
import { AtomHoverTooltip } from './components/ui/AtomHoverTooltip'

function App() {
  const isMobile = useMediaQuery('(max-width: 767px)')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [leftTab, setLeftTab] = useState<'preset' | 'search'>('preset')

  useEffect(() => {
    const ANGLE_EXPECTED: Record<string, Array<{ atoms: string; deg: number }>> = {
      water: [{ atoms: 'H-O-H', deg: 104.5 }],
      nh3: [{ atoms: 'H-N-H', deg: 107.3 }],
      ch4: [{ atoms: 'H-C-H', deg: 109.5 }],
      bf3: [{ atoms: 'F-B-F', deg: 120.0 }],
    }

    Object.entries(ANGLE_EXPECTED).forEach(([id, expected]) => {
      const mol = molecules.find((m) => m.id === id)
      if (!mol) return
      const angles = extractBondAngles(mol)
      expected.forEach(({ atoms, deg }) => {
        if (angles.length === 0) {
          console.warn(`❌ ${mol.formula} ${atoms}: 결합각 없음`)
          return
        }
        const closest = angles.reduce((best, a) =>
          Math.abs(a.angleDeg - deg) < Math.abs(best.angleDeg - deg) ? a : best,
        )
        const pass = Math.abs(closest.angleDeg - deg) < 2.0
        console.warn(`${pass ? '✅' : '❌'} ${mol.formula} ${atoms}: 계산 ${closest.angleDeg.toFixed(1)}° / 기대 ${deg}°`)
      })
    })
  }, [])

  return (
    <div className="h-screen w-screen bg-[#050a0f] text-white">
      <div className="flex h-full w-full">
        <div className="relative min-h-0 min-w-0 flex-1">
          <MoleculeViewer />

          <AtomHoverTooltip />

          <div className="pointer-events-none absolute left-4 top-4 z-10 flex flex-col gap-3">
            <div className="pointer-events-auto">
              <div className="mb-2 inline-flex overflow-hidden rounded-xl border border-white/10 bg-black/30 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => setLeftTab('preset')}
                  className={`px-3 py-2 text-xs ${leftTab === 'preset' ? 'bg-yellow-300/20 text-white' : 'text-white/70 hover:bg-white/5'}`}
                >
                  기본 분자
                </button>
                <button
                  type="button"
                  onClick={() => setLeftTab('search')}
                  className={`px-3 py-2 text-xs ${leftTab === 'search' ? 'bg-yellow-300/20 text-white' : 'text-white/70 hover:bg-white/5'}`}
                >
                  🔍 직접 검색
                </button>
              </div>
              {leftTab === 'preset' ? <MoleculeSelector /> : <MoleculeSearch />}
            </div>
          </div>

          <div className="pointer-events-none absolute right-4 top-4 z-10">
            <div className="pointer-events-auto">
              <ViewModeToggle />
            </div>
          </div>

          {isMobile && (
            <div className="pointer-events-none absolute bottom-4 left-1/2 z-20 -translate-x-1/2">
              <button
                type="button"
                onClick={() => setDrawerOpen((v) => !v)}
                className="pointer-events-auto rounded-full border border-white/10 bg-black/50 px-4 py-2 text-sm backdrop-blur-md"
              >
                {drawerOpen ? '패널 닫기' : '결과 패널'}
              </button>
            </div>
          )}
        </div>

        {!isMobile && (
          <aside className="w-80 shrink-0 border-l border-white/10 bg-black/20 p-4">
            <PanelShell>
              <InfoTooltip />
              <ResultPanel />
            </PanelShell>
          </aside>
        )}
      </div>

      {isMobile && (
        <div
          className={`fixed inset-x-0 bottom-0 z-30 transition-transform duration-300 ${drawerOpen ? 'translate-y-0' : 'translate-y-full'}`}
        >
          <div className="mx-auto max-w-2xl rounded-t-2xl border border-white/10 bg-black/70 backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div className="text-sm font-semibold">결과</div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-1 text-xs"
              >
                닫기
              </button>
            </div>
            <div className="p-4">
              <PanelShell>
                <InfoTooltip />
                <ResultPanel />
              </PanelShell>
            </div>
          </div>
        </div>
      )}
    </div>  
  )
}

export default App
  