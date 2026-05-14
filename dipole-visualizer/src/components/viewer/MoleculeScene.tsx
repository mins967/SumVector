import { useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Group } from 'three'
import type { Atom } from '../../types/index.ts'
import { useMoleculeStore } from '../../store/moleculeStore.ts'
import { calcCenterOfMass } from '../../lib/dipoleCalculator.ts'
import { AtomMesh } from './AtomMesh'
import { AtomLabel } from './AtomLabel'
import { BondMesh } from './BondMesh'
import { BondDipoleLayer } from '../arrows/BondDipoleLayer'
import { TotalDipoleLayer } from '../arrows/TotalDipoleLayer'
import { BondAngleLayer } from '../angles/BondAngleLayer'
import { useSpring } from '@react-spring/three'
import type { DipoleCalculationResult } from '../../types/index.ts'

type Props = {
  onHoverAtom?: (atom: Atom | null) => void
}

export function MoleculeScene({ onHoverAtom }: Props) {
  const selectedMolecule = useMoleculeStore((s) => s.selectedMolecule)
  const autoRotate = useMoleculeStore((s) => s.autoRotate)
  const viewMode = useMoleculeStore((s) => s.viewMode)
  const showDecomposed = useMoleculeStore((s) => s.showDecomposed)
  const showBondAngles = useMoleculeStore((s) => s.showBondAngles)
  const dipoleResult = useMoleculeStore((s) => s.dipoleResult)

  const [displayMolecule, setDisplayMolecule] = useState(selectedMolecule)
  const [displayDipole, setDisplayDipole] = useState<DipoleCalculationResult>(dipoleResult)
  const [opacityN, setOpacityN] = useState(1)
  const [, api] = useSpring(() => ({ opacity: 1, config: { duration: 150 } }))

  const groupRef = useRef<Group>(null)
  const centerOfMass = useMemo(() => calcCenterOfMass(displayMolecule.atoms), [displayMolecule.atoms])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      await api.start({
        opacity: 0,
        config: { duration: 150 },
        onChange: (r) => setOpacityN(r.value.opacity),
      })
      if (cancelled) return
      setDisplayMolecule(selectedMolecule)
      setDisplayDipole(dipoleResult)
      await api.start({
        opacity: 1,
        config: { duration: 150 },
        onChange: (r) => setOpacityN(r.value.opacity),
      })
    })()
    return () => {
      cancelled = true
    }
  }, [api, selectedMolecule, dipoleResult])

  useFrame((_, delta) => {
    if (!autoRotate) return
    if (!groupRef.current) return
    groupRef.current.rotation.y += 0.3 * delta
  })

  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 5, 5]} intensity={0.8} />
      <directionalLight position={[-5, -3, -5]} intensity={0.3} />

      <group ref={groupRef}>
        {displayMolecule.bonds.map((b) => (
          <BondMesh key={b.id} bond={b} atoms={displayMolecule.atoms} opacity={0.9 * opacityN} />
        ))}
        {displayMolecule.atoms.map((a) => (
          <AtomMesh key={a.id} atom={a} onHover={onHoverAtom ?? (() => {})} opacity={opacityN} />
        ))}
        {displayMolecule.atoms.map((a) => (
          <AtomLabel key={`label-${a.id}`} atom={a} opacity={opacityN} />
        ))}

        {viewMode === 'bonds' && (
          <BondDipoleLayer
            dipoleResult={displayDipole}
            atoms={displayMolecule.atoms}
            showDecomposed={showDecomposed}
            opacity={opacityN}
          />
        )}
        {viewMode === 'total' && (
          <TotalDipoleLayer
            dipoleResult={displayDipole}
            centerOfMass={centerOfMass}
            showDecomposed={showDecomposed}
            opacity={opacityN}
          />
        )}

        <BondAngleLayer molecule={displayMolecule} visible={showBondAngles} />
      </group>

      <OrbitControls enableDamping dampingFactor={0.05} />
    </>
  )
}

