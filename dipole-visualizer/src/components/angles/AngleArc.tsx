import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { Line } from '@react-three/drei'
import type { BondAngle } from '../../lib/angleCalculator.ts'

export interface AngleArcProps {
  angle: BondAngle
  arcRadius?: number
  color?: string
  opacity?: number
  visible: boolean
  showArcFill?: boolean
}

function sub(a: THREE.Vector3, b: THREE.Vector3): THREE.Vector3 {
  return new THREE.Vector3(a.x - b.x, a.y - b.y, a.z - b.z)
}

function arcSamplePoints(
  center: THREE.Vector3,
  u1: THREE.Vector3,
  u2: THREE.Vector3,
  radius: number,
  segments: number,
): THREE.Vector3[] {
  const dot = Math.min(1, Math.max(-1, u1.dot(u2)))
  const omega = Math.acos(dot)
  const sinO = Math.sin(omega)
  const pts: THREE.Vector3[] = []
  if (sinO < 1e-8) return pts

  for (let i = 0; i <= segments; i++) {
    const s = i / segments
    const w1 = Math.sin((1 - s) * omega) / sinO
    const w2 = Math.sin(s * omega) / sinO
    const dir = new THREE.Vector3(u1.x * w1 + u2.x * w2, u1.y * w1 + u2.y * w2, u1.z * w1 + u2.z * w2)
    pts.push(new THREE.Vector3(center.x + radius * dir.x, center.y + radius * dir.y, center.z + radius * dir.z))
  }
  return pts
}

export function AngleArc({
  angle,
  arcRadius,
  color = '#AADDFF',
  opacity = 0.7,
  visible,
  showArcFill = false,
}: AngleArcProps) {
  const center = angle.centerAtom.position
  const c = useMemo(() => new THREE.Vector3(center.x, center.y, center.z), [center.x, center.y, center.z])

  const { u1, u2, radius } = useMemo(() => {
    const from = angle.fromAtom.position
    const to = angle.toAtom.position
    const v1 = sub(new THREE.Vector3(from.x, from.y, from.z), c).normalize()
    const v2 = sub(new THREE.Vector3(to.x, to.y, to.z), c).normalize()
    const r = arcRadius ?? angle.centerAtom.radius * 1.8
    return { u1: v1, u2: v2, radius: r }
  }, [angle, arcRadius, c])

  const arcPts = useMemo(() => arcSamplePoints(c, u1, u2, radius, 32), [c, u1, u2, radius])

  const linePoints = useMemo(() => arcPts.map((p) => [p.x, p.y, p.z] as [number, number, number]), [arcPts])

  const fillGeom = useMemo(() => {
    if (!showArcFill || arcPts.length < 2) return null
    const geo = new THREE.BufferGeometry()
    const verts: number[] = []
    verts.push(c.x, c.y, c.z)
    for (const p of arcPts) {
      verts.push(p.x, p.y, p.z)
    }
    const pos = new Float32Array(verts)
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const indices: number[] = []
    for (let i = 1; i < arcPts.length; i++) {
      indices.push(0, i, i + 1)
    }
    geo.setIndex(indices)
    geo.computeVertexNormals()
    return geo
  }, [showArcFill, arcPts, c])

  useEffect(() => {
    return () => {
      fillGeom?.dispose()
    }
  }, [fillGeom])

  if (!visible || arcPts.length < 2) return null

  return (
    <group renderOrder={5}>
      <Line
        points={linePoints}
        color={color}
        lineWidth={1}
        transparent
        opacity={opacity}
        depthWrite={false}
        depthTest={false}
      />
      {showArcFill && fillGeom && (
        <mesh geometry={fillGeom} renderOrder={4}>
          <meshBasicMaterial color={color} transparent opacity={0.08} side={THREE.DoubleSide} depthWrite={false} depthTest={false} />
        </mesh>
      )}
    </group>
  )
}
