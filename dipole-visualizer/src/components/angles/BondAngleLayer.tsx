import { useMemo } from 'react'
import * as THREE from 'three'
import { Line } from '@react-three/drei'
import type { Molecule } from '../../types/index.ts'
import { angleHueColor, extractBondAngles, type BondAngle } from '../../lib/angleCalculator.ts'
import { AngleArc } from './AngleArc'
import { AngleLabel } from './AngleLabel'

export interface BondAngleLayerProps {
  molecule: Molecule
  visible: boolean
  showArcFill?: boolean
  showAuxiliaryLines?: boolean
}

function unitFrom(center: BondAngle['centerAtom'], leg: BondAngle['fromAtom']): THREE.Vector3 {
  const cx = center.position.x
  const cy = center.position.y
  const cz = center.position.z
  const lx = leg.position.x
  const ly = leg.position.y
  const lz = leg.position.z
  const v = new THREE.Vector3(lx - cx, ly - cy, lz - cz)
  return v.normalize()
}

export function BondAngleLayer({ molecule, visible, showArcFill = false, showAuxiliaryLines = false }: BondAngleLayerProps) {
  const angles = useMemo(() => extractBondAngles(molecule), [molecule])

  const auxLines = useMemo(() => {
    if (!visible || !showAuxiliaryLines) return []
    const lines: Array<{ key: string; points: [number, number, number][] }> = []
    for (const a of angles) {
      const r = a.centerAtom.radius * 1.8
      const c = a.centerAtom.position
      const u1 = unitFrom(a.centerAtom, a.fromAtom)
      const u2 = unitFrom(a.centerAtom, a.toAtom)
      const e1: [number, number, number] = [c.x + u1.x * r, c.y + u1.y * r, c.z + u1.z * r]
      const e2: [number, number, number] = [c.x + u2.x * r, c.y + u2.y * r, c.z + u2.z * r]
      const pFrom: [number, number, number] = [a.fromAtom.position.x, a.fromAtom.position.y, a.fromAtom.position.z]
      const pTo: [number, number, number] = [a.toAtom.position.x, a.toAtom.position.y, a.toAtom.position.z]
      lines.push({ key: `${a.id}-a`, points: [e1, pFrom] })
      lines.push({ key: `${a.id}-b`, points: [e2, pTo] })
    }
    return lines
  }, [angles, visible, showAuxiliaryLines])

  if (!visible || angles.length === 0) return null

  return (
    <group renderOrder={5}>
      {angles.map((ang) => {
        const col = angleHueColor(ang.angleDeg)
        const r = ang.centerAtom.radius * 1.8
        return (
          <group key={ang.id}>
            <AngleArc angle={ang} arcRadius={r} color={col} opacity={0.75} visible={visible} showArcFill={showArcFill} />
            <AngleLabel angle={ang} arcRadius={r} visible={visible} />
          </group>
        )
      })}
      {showAuxiliaryLines &&
        auxLines.map(({ key, points }) => (
          <Line
            key={key}
            points={points}
            color="#AADDFF"
            lineWidth={1}
            dashed
            dashSize={0.06}
            gapSize={0.04}
            transparent
            opacity={0.45}
            depthWrite={false}
            depthTest={false}
          />
        ))}
    </group>
  )
}
