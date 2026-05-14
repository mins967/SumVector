import { useMemo, useState } from 'react'
import { useMoleculeStore } from '../../store/moleculeStore.ts'

function isLikelySmiles(input: string) {
  // SMILES에 자주 등장하는 특수문자들이 포함되면 SMILES로 간주
  return /[()=#\\/[@+-]/.test(input)
}

export function MoleculeSearch() {
  const fetchAndSetMolecule = useMoleculeStore((s) => s.fetchAndSetMolecule)
  const fetchStatus = useMoleculeStore((s) => s.fetchStatus)
  const fetchError = useMoleculeStore((s) => s.fetchError)

  const [inputValue, setInputValue] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')

  const mergedStatus = fetchStatus !== 'idle' ? fetchStatus : status
  const mergedError = fetchError ?? errorMessage

  const hint = useMemo(() => {
    const v = inputValue.trim()
    if (!v) return '예: water, ethanol, CC(=O)O'
    return isLikelySmiles(v) ? 'SMILES로 검색합니다' : '영문명으로 검색합니다'
  }, [inputValue])

  async function run() {
    const v = inputValue.trim()
    if (!v) return
    setStatus('loading')
    setErrorMessage('')
    try {
      await fetchAndSetMolecule(v)
      setStatus('success')
    } catch (e) {
      setStatus('error')
      setErrorMessage(e instanceof Error ? e.message : '검색에 실패했습니다.')
    }
  }

  return (
    <div className="rounded-xl border border-white/10 bg-black/35 backdrop-blur-md px-3 py-2">
      <div className="mb-1 text-xs font-medium text-white/70">직접 검색 (영문명 / SMILES)</div>
      <div className="flex gap-2">
        <input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') run()
          }}
          placeholder="분자명 또는 SMILES 입력"
          className="w-[360px] max-w-[60vw] flex-1 rounded-lg border border-white/10 bg-black/60 px-3 py-2 text-sm text-white outline-none focus:border-yellow-300/40"
        />
        <button
          type="button"
          onClick={run}
          disabled={mergedStatus === 'loading'}
          className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white hover:bg-white/10 disabled:opacity-50"
        >
          검색
        </button>
      </div>
      <div className="mt-1 text-xs text-white/60">{hint}</div>

      {mergedStatus === 'loading' && <div className="mt-2 text-xs text-white/70">로딩 중...</div>}
      {mergedStatus === 'error' && mergedError && <div className="mt-2 text-xs text-red-300">{mergedError}</div>}
    </div>
  )
}

