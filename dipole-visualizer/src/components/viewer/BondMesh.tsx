import { useMemo } from 'react'
import type { Atom, Bond } from '../../types/index.ts'
import * as THREE from 'three'

type Props = {
  bond: Bond
  atoms: Atom[]
  opacity?: number
}

function getAtom(atoms: Atom[], id: string): Atom {
  const a = atoms.find((x) => x.id === id)
  if (!a) throw new Error(`Atom not found: ${id}`)
  return a
}

function clampOrder(o: number | undefined): 1 | 2 | 3 {
  const n = Math.round(o ?? 1)
  if (n >= 3) return 3
  if (n === 2) return 2
  return 1
}

/** 단일 / 이중 / 삼중을 굵기·평행 원통 개수·색으로 구분 */
function bondVisual(order: 1 | 2 | 3): {
  cylinderRadius: number
  offsets: [number, number, number][]
  color: string
} {
  if (order === 3) {
    const R = 0.076
    const twoPi3 = (2 * Math.PI) / 3
    return {
      cylinderRadius: 0.034,
      offsets: [
        [R, 0, 0],
        [R * Math.cos(twoPi3), 0, R * Math.sin(twoPi3)],
        [R * Math.cos(2 * twoPi3), 0, R * Math.sin(2 * twoPi3)],
      ],
      color: '#c9a87c',
    }
  }
  if (order === 2) {
    const half = 0.09 * 0.5
    return {
      cylinderRadius: 0.042,
      offsets: [
        [half, 0, 0],
        [-half, 0, 0],
      ],
      color: '#8ab4d8',
    }
  }
  return {
    cylinderRadius: 0.06,
    offsets: [[0, 0, 0]],
    color: '#888888',
  }
}

export function BondMesh({ bond, atoms, opacity = 0.9 }: Props) {
  const order = clampOrder(bond.order)

  const { position, quaternion, length, offsets, cylinderRadius, color } = useMemo(() => {
    const from = getAtom(atoms, bond.from).position
    const to = getAtom(atoms, bond.to).position

    const vFrom = new THREE.Vector3(from.x, from.y, from.z)
    const vTo = new THREE.Vector3(to.x, to.y, to.z)
    const dir = new THREE.Vector3().subVectors(vTo, vFrom)
    const len = dir.length()

    const mid = new THREE.Vector3().addVectors(vFrom, vTo).multiplyScalar(0.5)

    const yAxis = new THREE.Vector3(0, 1, 0)
    const q = new THREE.Quaternion().setFromUnitVectors(yAxis, dir.clone().normalize())

    const vis = bondVisual(order)

    return {
      position: mid,
      quaternion: q,
      length: len,
      offsets: vis.offsets,
      cylinderRadius: vis.cylinderRadius,
      color: vis.color,
    }
  }, [atoms, bond.from, bond.to, order])

  return (
    <group position={position} quaternion={quaternion}>
      {offsets.map((off, i) => (
        <mesh key={i} position={off}>
          <cylinderGeometry args={[cylinderRadius, cylinderRadius, length, 16, 1]} />
          <meshPhongMaterial color={color} transparent opacity={opacity} />
        </mesh>
      ))}
    </group>
  )
}
