import { Canvas } from '@react-three/fiber'
import { MoleculeScene } from './MoleculeScene'
import { useMoleculeStore } from '../../store/moleculeStore.ts'

export function MoleculeViewer() {
  const setHoveredAtom = useMoleculeStore((s) => s.setHoveredAtom)

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: 0 }}>
      <Canvas
        camera={{ position: [0, 0, 8], fov: 45 }}
        gl={{ antialias: true }}
        dpr={window.devicePixelRatio}
        style={{
          background: 'radial-gradient(ellipse at center, #0d1b2a 0%, #050a0f 100%)',
        }}
      >
        <MoleculeScene onHoverAtom={setHoveredAtom} />
      </Canvas>
    </div>
  )
}
