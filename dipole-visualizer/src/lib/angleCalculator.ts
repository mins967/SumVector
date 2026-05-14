import type { Atom, Molecule, Vector3D } from '../types/index.ts'

export interface BondAngle {
  id: string
  centerAtom: Atom
  fromAtom: Atom
  toAtom: Atom
  angleDeg: number
  bisectorDir: Vector3D
}

function sub(a: Vector3D, b: Vector3D): Vector3D {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }
}

function dot(a: Vector3D, b: Vector3D): number {
  return a.x * b.x + a.y * b.y + a.z * b.z
}

function mag(v: Vector3D): number {
  return Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z)
}

function normalize(v: Vector3D): Vector3D {
  const m = mag(v)
  if (m < 1e-12) return { x: 0, y: 1, z: 0 }
  return { x: v.x / m, y: v.y / m, z: v.z / m }
}

function cross(a: Vector3D, b: Vector3D): Vector3D {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  }
}

/** 세 원자로 결합각 (°), 소수점 1자리 */
export function calcAngle(center: Atom, from: Atom, to: Atom): number {
  const v1 = normalize(sub(from.position, center.position))
  const v2 = normalize(sub(to.position, center.position))
  const c = Math.min(1, Math.max(-1, dot(v1, v2)))
  const rad = Math.acos(c)
  const deg = (rad * 180) / Math.PI
  return Math.round(deg * 10) / 10
}

/** 이등분선 단위벡터 (레이블 위치용). 180° 근처면 수직 방향 */
export function calcBisector(center: Atom, from: Atom, to: Atom): Vector3D {
  const u1 = normalize(sub(from.position, center.position))
  const u2 = normalize(sub(to.position, center.position))
  const sum = { x: u1.x + u2.x, y: u1.y + u2.y, z: u1.z + u2.z }
  const m = mag(sum)
  if (m > 1e-8) return normalize(sum)

  const ax = Math.abs(u1.x)
  const ay = Math.abs(u1.y)
  const az = Math.abs(u1.z)
  let perp: Vector3D
  if (ax <= ay && ax <= az) perp = cross(u1, { x: 1, y: 0, z: 0 })
  else if (ay <= ax && ay <= az) perp = cross(u1, { x: 0, y: 1, z: 0 })
  else perp = cross(u1, { x: 0, y: 0, z: 1 })

  return normalize(perp)
}

function atomById(atoms: Atom[], id: string): Atom | undefined {
  return atoms.find((a) => a.id === id)
}

/** 분자 그래프 인접 리스트 (무향) */
function buildAdjacency(molecule: Molecule): Map<string, Set<string>> {
  const adj = new Map<string, Set<string>>()
  const add = (a: string, b: string) => {
    if (!adj.has(a)) adj.set(a, new Set())
    if (!adj.has(b)) adj.set(b, new Set())
    adj.get(a)!.add(b)
    adj.get(b)!.add(a)
  }
  for (const b of molecule.bonds) {
    add(b.from, b.to)
  }
  return adj
}

export function extractBondAngles(molecule: Molecule): BondAngle[] {
  const adj = buildAdjacency(molecule)
  const seen = new Set<string>()
  const out: BondAngle[] = []

  for (const center of molecule.atoms) {
    const neigh = [...(adj.get(center.id) ?? [])]
    if (neigh.length < 2) continue

    for (let i = 0; i < neigh.length; i++) {
      for (let j = i + 1; j < neigh.length; j++) {
        const idA = neigh[i]
        const idB = neigh[j]
        const key =
          idA < idB ? `${center.id}_${idA}_${idB}` : `${center.id}_${idB}_${idA}`
        if (seen.has(key)) continue
        seen.add(key)

        const fromAtom = atomById(molecule.atoms, idA)
        const toAtom = atomById(molecule.atoms, idB)
        if (!fromAtom || !toAtom) continue

        const angleDeg = calcAngle(center, fromAtom, toAtom)
        if (angleDeg < 5 || angleDeg > 175) continue

        const bisectorDir = calcBisector(center, fromAtom, toAtom)

        out.push({
          id: key,
          centerAtom: center,
          fromAtom,
          toAtom,
          angleDeg,
          bisectorDir,
        })
      }
    }
  }

  return out
}

/** 패널·호 색상 규칙과 동일 */
export function angleHueColor(angleDeg: number): string {
  if (angleDeg <= 90) return '#88AAFF'
  if (angleDeg <= 120) return '#CCDDFF'
  return '#FFEEAA'
}
