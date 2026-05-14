import { Billboard, Text } from '@react-three/drei'
import * as THREE from 'three'
import { useMemo } from 'react'
import type { DipoleCalculationResult, Vector3D } from '../../types/index.ts'
import { DecomposedArrows } from './DecomposedArrows'
import { DipoleArrow } from './DipoleArrow'

type Props = {
  dipoleResult: DipoleCalculationResult
  centerOfMass: Vector3D
  showDecomposed: boolean
  opacity?: number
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

export function TotalDipoleLayer({ dipoleResult, centerOfMass, showDecomposed, opacity = 1 }: Props) {
  const mag = dipoleResult.magnitude

  const sphereGeom = useMemo(() => new THREE.SphereGeometry(0.15, 24, 24), [])
  const sphereMat = useMemo(
    () =>
      new THREE.MeshPhongMaterial({
        color: new THREE.Color('#FFD700'),
        shininess: 90,
      }),
    [],
  )

  if (mag < 0.05) {
    return (
      <group>
        <mesh
          geometry={sphereGeom}
          material={sphereMat}
          position={[centerOfMass.x, centerOfMass.y, centerOfMass.z]}
          renderOrder={999}
        />
        <Billboard position={[centerOfMass.x, centerOfMass.y + 0.35, centerOfMass.z]}>
          <Text color="white" fontSize={0.24} anchorX="center" anchorY="middle" fillOpacity={opacity}>
            비극성 분자
          </Text>
        </Billboard>
      </group>
    )
  }

  const unit = normalize(dipoleResult.totalVector)
  // 원자에 가려지지 않게 시작점 약간 오프셋 + 더 크게
  const origin = add(centerOfMass, scale(unit, 0.25))
  const arrowScale = mag * 2.2

  return (
    <group>
      <DipoleArrow
        origin={origin}
        vector={unit}
        color="#FFD700"
        headLength={0.38}
        headWidth={0.24}
        scale={arrowScale}
        opacity={1 * opacity}
      />
      {showDecomposed && <DecomposedArrows origin={origin} vector={dipoleResult.totalVector} opacity={0.55 * opacity} />}
    </group>
  )
}

