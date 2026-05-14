import { Billboard, Text } from '@react-three/drei'
import type { BondAngle } from '../../lib/angleCalculator.ts'

export interface AngleLabelProps {
  angle: BondAngle
  arcRadius: number
  visible: boolean
}

export function AngleLabel({ angle, arcRadius, visible }: AngleLabelProps) {
  if (!visible) return null

  const { x, y, z } = angle.centerAtom.position
  const d = angle.bisectorDir
  const m = Math.sqrt(d.x * d.x + d.y * d.y + d.z * d.z) || 1
  const nx = d.x / m
  const ny = d.y / m
  const nz = d.z / m
  const scale = arcRadius * 1.5

  const labelPos: [number, number, number] = [x + nx * scale, y + ny * scale, z + nz * scale]

  const rounded = Math.round(angle.angleDeg)
  const text =
    Math.abs(angle.angleDeg - rounded) < 0.05 ? `${rounded}°` : `${angle.angleDeg.toFixed(1)}°`

  return (
    <Billboard position={labelPos} renderOrder={6}>
      <Text
        fontSize={0.18}
        color="#AADDFF"
        outlineWidth={0.02}
        outlineColor="#000000"
        anchorX="center"
        anchorY="middle"
      >
        {text}
      </Text>
    </Billboard>
  )
}
