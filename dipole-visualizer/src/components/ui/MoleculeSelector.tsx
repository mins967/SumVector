import { molecules } from '../../data/molecules.ts'
import { useMoleculeStore } from '../../store/moleculeStore.ts'

export function MoleculeSelector() {
  const selected = useMoleculeStore((s) => s.selectedMolecule)
  const setMolecule = useMoleculeStore((s) => s.setMolecule)

  return (
    <div className="rounded-xl border border-white/10 bg-black/35 backdrop-blur-md px-3 py-2">
      <div className="mb-1 text-xs font-medium text-white/70">분자 선택</div>
      <select
        value={selected.id}
        onChange={(e) => {
          const next = molecules.find((m) => m.id === e.target.value)
          if (next) setMolecule(next)
        }}
        className="w-64 max-w-[70vw] rounded-lg border border-white/10 bg-black/60 px-3 py-2 text-sm text-white outline-none focus:border-yellow-300/40"
      >
        {molecules.map((m) => (
          <option key={m.id} value={m.id}>
            {m.formula} — {m.name === 'Water' ? '물' : m.name}
          </option>
        ))}
      </select>
    </div>
  )
}

