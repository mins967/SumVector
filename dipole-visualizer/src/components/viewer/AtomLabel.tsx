import { Billboard, Text } from '@react-three/drei'
import type { Atom } from '../../types/index.ts'

type Props = {
  atom: Atom
  opacity?: number
}

export function AtomLabel({ atom, opacity = 1 }: Props) {
  // AtomMesh 반지름(atom.radius * 0.25) 기준으로 라벨이 원자에 묻히지 않도록 여유 오프셋 추가
  const yOffset = atom.radius * 0.25 + 0.25

  return (
    <Billboard position={[atom.position.x, atom.position.y + yOffset, atom.position.z]}>
      <Text color="white" fontSize={0.25} anchorX="center" anchorY="middle" fillOpacity={opacity}>
        {atom.element}
      </Text>
    </Billboard>
  )
}

