import { useMemo } from 'react'
import { animated, useSpring } from '@react-spring/three'
import type { Atom } from '../../types/index.ts'
import type { ThreeEvent } from '@react-three/fiber'

type Props = {
  atom: Atom
  onHover: (atom: Atom | null) => void
  opacity?: number
}

export function AtomMesh({ atom, onHover, opacity = 1 }: Props) {
  // vdw 반지름이 결합 길이에 비해 커서 화면상 과대해 보이므로 완만하게 축소
  const radius = useMemo(() => atom.radius * 0.25, [atom.radius])

  const [{ scale }, api] = useSpring(() => ({ scale: 1 }))

  return (
    <animated.mesh
      position={[atom.position.x, atom.position.y, atom.position.z]}
      scale={scale.to((s: number) => [s, s, s])}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation()
        api.start({ scale: 1.2 })
        onHover(atom)
      }}
      onPointerOut={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation()
        api.start({ scale: 1.0 })
        onHover(null)
      }}
    >
      <sphereGeometry args={[radius, 32, 32]} />
      <meshPhongMaterial color={atom.color} shininess={80} transparent={opacity < 1} opacity={opacity} />
    </animated.mesh>
  )
}

