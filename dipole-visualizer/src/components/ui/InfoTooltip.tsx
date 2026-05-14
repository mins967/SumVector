import { useMoleculeStore } from '../../store/moleculeStore.ts'

export function InfoTooltip() {
  const mol = useMoleculeStore((s) => s.selectedMolecule)

  return (
    <div className="rounded-xl border border-white/10 bg-black/35 backdrop-blur-md p-4">
      <div className="mb-1 text-sm font-semibold text-white">
        {mol.formula} <span className="text-white/70">({mol.name === 'Water' ? '물' : mol.name})</span>
      </div>
      <div className="text-xs text-white/75">{mol.description}</div>
    </div>
  )
}

