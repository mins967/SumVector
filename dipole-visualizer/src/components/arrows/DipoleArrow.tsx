import { useEffect, useMemo, useRef } from 'react'
import { useSpring } from '@react-spring/three'
import * as THREE from 'three'
import type { Vector3D } from '../../types/index.ts'

type Props = {
  origin: Vector3D
  vector: Vector3D
  color: string
  opacity?: number
  headLength?: number
  headWidth?: number
  scale?: number
  dashed?: boolean
}

export function DipoleArrow({
  origin,
  vector,
  color,
  opacity = 1.0,
  headLength = 0.2,
  headWidth = 0.12,
  scale = 1,
  dashed = false,
}: Props) {
  const arrowRef = useRef<THREE.ArrowHelper | null>(null)

  const [, api] = useSpring(() => ({ len: 0, config: { tension: 180, friction: 22 } }))

  const arrowHelper = useMemo(() => {
    const dir = new THREE.Vector3(0, 1, 0)
    const originV = new THREE.Vector3(origin.x, origin.y, origin.z)
    const length = 0.0001
    const arrow = new THREE.ArrowHelper(dir, originV, length, new THREE.Color(color).getHex(), headLength, headWidth)
    return arrow
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    arrowRef.current = arrowHelper
    return () => {
      // dispose
      const arrow = arrowRef.current
      if (arrow) {
        const line = arrow.line
        const cone = arrow.cone
        line.geometry?.dispose?.()
        ;(line.material as THREE.Material | undefined)?.dispose?.()
        cone.geometry?.dispose?.()
        ;(cone.material as THREE.Material | undefined)?.dispose?.()
      }
      arrowRef.current = null
    }
  }, [arrowHelper])

  useEffect(() => {
    const arrow = arrowRef.current
    if (!arrow) return

    const originV = new THREE.Vector3(origin.x, origin.y, origin.z)
    arrow.position.copy(originV)

    const v = new THREE.Vector3(vector.x, vector.y, vector.z)
    const len = v.length()
    const dir = len === 0 ? new THREE.Vector3(0, 1, 0) : v.clone().normalize()

    arrow.setDirection(dir)
    arrow.setColor(new THREE.Color(color))

    const finalLen = Math.max(0.0001, len * scale)
    api.start({
      from: { len: 0 },
      len: finalLen,
      config: { tension: 170, friction: 22 },
      onChange: (r) => {
        const arrowNow = arrowRef.current
        if (!arrowNow) return
        arrowNow.setLength(Math.max(0.0001, r.value.len), headLength, headWidth)
      },
    })

    const lineMat = arrow.line.material as THREE.Material & {
      opacity?: number
      transparent?: boolean
      depthTest?: boolean
      depthWrite?: boolean
    }
    const coneMat = arrow.cone.material as THREE.Material & {
      opacity?: number
      transparent?: boolean
      depthTest?: boolean
      depthWrite?: boolean
    }

    lineMat.transparent = opacity < 1
    coneMat.transparent = opacity < 1
    lineMat.opacity = opacity
    coneMat.opacity = opacity
    // 원자/결합에 묻히지 않도록(가시성 향상)
    lineMat.depthTest = false
    coneMat.depthTest = false
    lineMat.depthWrite = false
    coneMat.depthWrite = false

    if (dashed) {
      const dashedMat = new THREE.LineDashedMaterial({
        color: new THREE.Color(color),
        transparent: opacity < 1,
        opacity,
        dashSize: 0.1,
        gapSize: 0.06,
      })
      dashedMat.depthTest = false
      dashedMat.depthWrite = false
      arrow.line.material = dashedMat
      arrow.line.computeLineDistances()
    }
  }, [origin, vector, color, opacity, headLength, headWidth, scale, dashed, arrowHelper, api])

  return <primitive object={arrowHelper} />
}

