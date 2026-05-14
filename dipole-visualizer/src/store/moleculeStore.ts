import { create } from 'zustand'
import type { Atom, DipoleCalculationResult, Molecule } from '../types/index.ts'
import { molecules } from '../data/molecules.ts'
import { calculateMolecularDipole } from '../lib/dipoleCalculator.ts'
import { fetchByName, fetchBySmiles } from '../lib/pubchemClient.ts'
import { convertToMolecule } from '../lib/moleculeConverter.ts'

export interface MoleculeStore {
  selectedMolecule: Molecule
  dipoleResult: DipoleCalculationResult
  viewMode: 'bonds' | 'total'
  showDecomposed: boolean
  autoRotate: boolean
  showBondAngles: boolean
  isCustomMolecule: boolean
  fetchStatus: 'idle' | 'loading' | 'success' | 'error'
  fetchError: string | null
  hoveredAtom: Atom | null
  setHoveredAtom: (atom: Atom | null) => void
  setMolecule: (molecule: Molecule) => void
  setViewMode: (mode: 'bonds' | 'total') => void
  toggleDecomposed: () => void
  toggleAutoRotate: () => void
  toggleBondAngles: () => void
  fetchAndSetMolecule: (nameOrSmiles: string) => Promise<void>
}

const initialMolecule = molecules.find((m) => m.id === 'water') ?? molecules[0]
if (!initialMolecule) {
  throw new Error('No molecules available. Check src/data/molecules.ts')
}

export const useMoleculeStore = create<MoleculeStore>((set) => ({
  selectedMolecule: initialMolecule,
  dipoleResult: calculateMolecularDipole(initialMolecule),
  viewMode: 'bonds',
  showDecomposed: false,
  autoRotate: true,
  showBondAngles: true,
  isCustomMolecule: false,
  fetchStatus: 'idle',
  fetchError: null,
  hoveredAtom: null,
  setHoveredAtom: (atom) => set(() => ({ hoveredAtom: atom })),
  setMolecule: (molecule) =>
    set(() => ({
      selectedMolecule: molecule,
      dipoleResult: calculateMolecularDipole(molecule),
      isCustomMolecule: molecule.id.startsWith('pubchem:'),
      hoveredAtom: null,
    })),
  setViewMode: (mode) => set(() => ({ viewMode: mode })),
  toggleDecomposed: () => set((s) => ({ showDecomposed: !s.showDecomposed })),
  toggleAutoRotate: () => set((s) => ({ autoRotate: !s.autoRotate })),
  toggleBondAngles: () => set((s) => ({ showBondAngles: !s.showBondAngles })),
  fetchAndSetMolecule: async (nameOrSmiles: string) => {
    const input = nameOrSmiles.trim()
    if (!input) return

    set(() => ({ fetchStatus: 'loading', fetchError: null }))
    try {
      const isSmiles = /[()=#\\/[@+-]/.test(input)
      const raw = isSmiles ? await fetchBySmiles(input) : await fetchByName(input)
      const mol = convertToMolecule(raw, input)

      set(() => ({
        selectedMolecule: mol,
        dipoleResult: calculateMolecularDipole(mol),
        isCustomMolecule: true,
        fetchStatus: 'success',
        fetchError: null,
        hoveredAtom: null,
      }))
    } catch (e) {
      const msg = e instanceof Error ? e.message : '검색에 실패했습니다.'
      set(() => ({ fetchStatus: 'error', fetchError: msg }))
      throw new Error(msg, { cause: e })
    }
  },
}))

