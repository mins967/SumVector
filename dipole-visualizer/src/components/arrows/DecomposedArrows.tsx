import type { Vector3D } from '../../types/index.ts'
import { DipoleArrow } from './DipoleArrow'

type Props = {
  origin: Vector3D
  vector: Vector3D
  opacity?: number
}

const EPS = 0.05

export function DecomposedArrows({ origin, vector, opacity = 0.55 }: Props) {
  const comps: Array<{ axis: 'x' | 'y' | 'z'; value: number; color: string }> = [
    { axis: 'x', value: vector.x, color: '#FF4444' },
    { axis: 'y', value: vector.y, color: '#44FF44' },
    { axis: 'z', value: vector.z, color: '#4488FF' },
  ]

  return (
    <>
      {comps.map((c) => {
        const abs = Math.abs(c.value)
        if (abs < EPS) return null

        const unit: Vector3D =
          c.axis === 'x'
            ? { x: Math.sign(c.value) || 1, y: 0, z: 0 }
            : c.axis === 'y'
              ? { x: 0, y: Math.sign(c.value) || 1, z: 0 }
              : { x: 0, y: 0, z: Math.sign(c.value) || 1 }

        return <DipoleArrow key={c.axis} origin={origin} vector={unit} color={c.color} opacity={opacity} scale={abs} dashed />
      })}
    </>
  )
}

