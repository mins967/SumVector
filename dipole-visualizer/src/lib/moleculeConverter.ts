import type { Molecule, Atom, Bond, Vector3D } from '../types/index.ts'
import type { ElementData } from './elementData'
import { ELEMENT_DATA } from './elementData'
import type { PubChemRawData } from './pubchemClient'

function dist(a: Vector3D, b: Vector3D) {
  const dx = a.x - b.x
  const dy = a.y - b.y
  const dz = a.z - b.z
  return Math.sqrt(dx * dx + dy * dy + dz * dz)
}

function centerOfMass(atoms: Array<{ pos: Vector3D; mass: number }>): Vector3D {
  let total = 0
  let x = 0
  let y = 0
  let z = 0
  for (const a of atoms) {
    total += a.mass
    x += a.pos.x * a.mass
    y += a.pos.y * a.mass
    z += a.pos.z * a.mass
  }
  if (total === 0) return { x: 0, y: 0, z: 0 }
  return { x: x / total, y: y / total, z: z / total }
}

export function estimateBondDipole(
  element1: ElementData,
  element2: ElementData,
  bondLengthAngstrom: number,
  bondOrder: number,
): number {
  const chi1 = element1.electronegativity
  const chi2 = element2.electronegativity
  if (chi1 === null || chi2 === null) return 0

  const dChi = Math.abs(chi1 - chi2)
  const fIonic = 1 - Math.exp(-0.25 * dChi * dChi)
  const eAngToDebye = 4.803
  const base = fIonic * bondLengthAngstrom * eAngToDebye
  const mult = bondOrder === 2 ? 1.4 : bondOrder === 3 ? 1.7 : 1.0
  return base * mult
}

export function convertToMolecule(raw: PubChemRawData, inputName: string): Molecule {
  const atoms: Atom[] = raw.atoms.map((a, i) => {
    const el = ELEMENT_DATA[a.atomicNumber]
    const symbol = el?.symbol ?? `E${a.atomicNumber}`
    const en = el?.electronegativity ?? 0
    const color = el?.color ?? '#B0B0B0'
    const radius = el?.vanDerWaalsRadius ?? 2.0

    return {
      id: `a${i + 1}`,
      element: symbol,
      position: { x: a.x, y: a.y, z: a.z },
      electronegativity: en,
      color,
      radius,
    }
  })

  // Shift so center-of-mass is at origin
  const com = centerOfMass(
    raw.atoms.map((a) => {
      const el = ELEMENT_DATA[a.atomicNumber]
      return { pos: { x: a.x, y: a.y, z: a.z }, mass: el?.atomicMass ?? a.atomicNumber }
    }),
  )
  for (const at of atoms) {
    at.position = { x: at.position.x - com.x, y: at.position.y - com.y, z: at.position.z - com.z }
  }

  const bonds: Bond[] = raw.bonds.map((b, i) => {
    const fromId = `a${b.aid1}`
    const toId = `a${b.aid2}`
    const a1 = atoms.find((x) => x.id === fromId)
    const a2 = atoms.find((x) => x.id === toId)
    if (!a1 || !a2) {
      return { id: `b${i + 1}`, from: fromId, to: toId, bondDipoleMagnitude: 0, order: 1 }
    }

    const el1 = getElementDataBySymbol(a1.element)
    const el2 = getElementDataBySymbol(a2.element)
    const length = dist(a1.position, a2.position)
    const mag = el1 && el2 ? estimateBondDipole(el1, el2, length, b.order) : 0

    const order = Math.min(3, Math.max(1, Math.round(b.order) || 1))
    return { id: `b${i + 1}`, from: fromId, to: toId, bondDipoleMagnitude: mag, order }
  })

  const name = raw.iupacName || inputName
  const formula = raw.formula || ''
  const description = raw.iupacName ? `PubChem IUPAC: ${raw.iupacName}` : 'PubChem에서 가져온 3D 구조'

  return {
    id: `pubchem:${inputName}`,
    name,
    formula,
    description,
    atoms,
    bonds,
    experimentalDipole: undefined,
  }
}

function getElementDataBySymbol(symbol: string): ElementData | undefined {
  const s = symbol.trim()
  const hit = Object.values(ELEMENT_DATA).find((e) => e.symbol === s)
  return hit
}

