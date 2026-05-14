import type { Atom, Bond, BondDipoleResult, DipoleCalculationResult, Molecule, Vector3D } from '../types/index.ts'
import { molecules } from '../data/molecules.ts'
import { getElementBySymbol } from './elementData'

export function addVectors(a: Vector3D, b: Vector3D): Vector3D {
  return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z }
}

export function scaleVector(v: Vector3D, scalar: number): Vector3D {
  return { x: v.x * scalar, y: v.y * scalar, z: v.z * scalar }
}

export function magnitude(v: Vector3D): number {
  return Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z)
}

export function normalize(v: Vector3D): Vector3D {
  const m = magnitude(v)
  if (m === 0) return { x: 0, y: 0, z: 0 }
  return scaleVector(v, 1 / m)
}

const ATOMIC_MASS: Record<string, number> = {
  H: 1.008,
  C: 12.011,
  N: 14.007,
  O: 15.999,
  F: 18.998,
  S: 32.06,
  Cl: 35.45,
  B: 10.81,
}

export function calcCenterOfMass(atoms: Atom[]): Vector3D {
  let totalMass = 0
  let acc: Vector3D = { x: 0, y: 0, z: 0 }

  for (const a of atoms) {
    const m = ATOMIC_MASS[a.element] ?? getElementBySymbol(a.element)?.atomicMass ?? 0
    totalMass += m
    acc = addVectors(acc, scaleVector(a.position, m))
  }

  if (totalMass === 0) return { x: 0, y: 0, z: 0 }
  return scaleVector(acc, 1 / totalMass)
}

function getAtom(atoms: Atom[], id: string): Atom {
  const a = atoms.find((x) => x.id === id)
  if (!a) throw new Error(`Atom not found: ${id}`)
  return a
}

export function calcBondDipoleVector(bond: Bond, atoms: Atom[]): BondDipoleResult {
  const a1 = getAtom(atoms, bond.from)
  const a2 = getAtom(atoms, bond.to)

  // δ+ → δ- (lower electronegativity → higher electronegativity)
  const from = a1.electronegativity <= a2.electronegativity ? a1 : a2
  const to = from === a1 ? a2 : a1

  const raw: Vector3D = {
    x: to.position.x - from.position.x,
    y: to.position.y - from.position.y,
    z: to.position.z - from.position.z,
  }

  const dir = normalize(raw)
  const vec = scaleVector(dir, bond.bondDipoleMagnitude)

  return {
    bondId: bond.id,
    fromAtom: from.id,
    toAtom: to.id,
    vector: vec,
    magnitude: bond.bondDipoleMagnitude,
  }
}

export function calculateMolecularDipole(molecule: Molecule): DipoleCalculationResult {
  const bondDipoles = molecule.bonds.map((b) => calcBondDipoleVector(b, molecule.atoms))
  const totalVector = bondDipoles.reduce<Vector3D>((acc, bd) => addVectors(acc, bd.vector), { x: 0, y: 0, z: 0 })
  const mag = magnitude(totalVector)

  const experimentalDipole = molecule.experimentalDipole
  const error =
    experimentalDipole !== undefined && experimentalDipole > 0
      ? (Math.abs(mag - experimentalDipole) / experimentalDipole) * 100
      : undefined

  return {
    bondDipoles,
    totalVector,
    magnitude: mag,
    unit: 'Debye',
    experimentalDipole,
    error,
  }
}

// ---- Verification (console) ----
const testMolecules = ['water', 'co2', 'nh3', 'hf']
testMolecules.forEach((id) => {
  const mol = molecules.find((m) => m.id === id)!
  const result = calculateMolecularDipole(mol)
  const err = result.error !== undefined ? ` | 실험값 오차: ${result.error.toFixed(1)}%` : ''
  console.log(`${mol.formula}: |μ| = ${result.magnitude.toFixed(2)} D${err}`)
})

