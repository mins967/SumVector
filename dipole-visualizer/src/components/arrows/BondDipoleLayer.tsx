import type { Atom, DipoleCalculationResult, Vector3D } from '../../types/index.ts'
import { DecomposedArrows } from './DecomposedArrows'
import { DipoleArrow } from './DipoleArrow'

type Props = {
  dipoleResult: DipoleCalculationResult
  atoms: Atom[]
  showDecomposed: boolean
  opacity?: number
}

const BOND_COLORS = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7']

function getAtom(atoms: Atom[], id: string): Atom {
  const a = atoms.find((x) => x.id === id)
  if (!a) throw new Error(`Atom not found: ${id}`)
  return a
}

function midpoint(a: Vector3D, b: Vector3D): Vector3D {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 }
}

function normalize(v: Vector3D): Vector3D {
  const m = Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z)
  if (m === 0) return { x: 0, y: 1, z: 0 }
  return { x: v.x / m, y: v.y / m, z: v.z / m }
}

function add(a: Vector3D, b: Vector3D): Vector3D {
  return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z }
}

function scale(v: Vector3D, s: number): Vector3D {
  return { x: v.x * s, y: v.y * s, z: v.z * s }
}

export function BondDipoleLayer({ dipoleResult, atoms, showDecomposed, opacity = 1 }: Props) {
  return (
    <>
      {dipoleResult.bondDipoles.map((bd, idx) => {
        const from = getAtom(atoms, bd.fromAtom)
        const to = getAtom(atoms, bd.toAtom)
        const mid = midpoint(from.position, to.position)

        const color = BOND_COLORS[idx % BOND_COLORS.length]
        const unit = normalize(bd.vector)
        // 원자 표면 밖으로 조금 빼서(겹침 방지) 더 크게 보여주기
        const origin = add(mid, scale(unit, 0.25))
        const arrowScale = bd.magnitude * 1.6

        return (
          <group key={bd.bondId}>
            <DipoleArrow
              origin={origin}
              vector={unit}
              color={color}
              scale={arrowScale}
              opacity={0.98 * opacity}
              headLength={0.26}
              headWidth={0.16}
            />
            {showDecomposed && <DecomposedArrows origin={origin} vector={bd.vector} opacity={0.55 * opacity} />}
          </group>
        )
      })}
    </>
  )
}

