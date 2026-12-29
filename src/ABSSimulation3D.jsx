import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Html, useGLTF } from '@react-three/drei'
import { MathUtils } from 'three'

function MovingCar({ stepIndex }) {
  const carRef = useRef()
  const { scene } = useGLTF('/models/car.glb')
  const model = useMemo(() => scene.clone(true), [scene])
  const targets = [-2.2, -1.6, -1.0, -0.35, 0.05]

  useFrame((state, delta) => {
    if (!carRef.current) return
    const index = Math.max(0, Math.min(stepIndex, 4))
    const target = stepIndex < 0 ? -2.2 : targets[index]
    carRef.current.position.x = MathUtils.damp(
      carRef.current.position.x, target, stepIndex >= 3 ? 1.0 : 1.8,
      Math.min(delta, 0.05)
    )
  })

  return (
    <group ref={carRef} position={[-2.2, 0, 0]}>
      <primitive object={model} scale={1.12} rotation={[0, Math.PI / 2, 0]} />
    </group>
  )
}

function Road() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0]}>
        <planeGeometry args={[13, 5]} />
        <meshStandardMaterial color="#202b39" roughness={0.92} />
      </mesh>
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-5.6 + i * 1.6, -0.105, 0]}>
          <planeGeometry args={[0.85, 0.055]} />
          <meshBasicMaterial color="#dce7f3" />
        </mesh>
      ))}
      <gridHelper args={[13, 26, '#3b5268', '#304255']} position={[0, -0.09, 0]} />
    </group>
  )
}

function WheelIndicators({ stepIndex }) {
  const wheelRefs = useRef([])
  useFrame((state, delta) => {
    wheelRefs.current.forEach((wheel, i) => {
      if (!wheel) return
      const active = stepIndex >= 1
      const pulse = stepIndex === 3
        ? 0.65 + Math.abs(Math.sin(state.clock.elapsedTime * 12 + i)) * 0.7
        : stepIndex === 4 ? 0.9 : 0.35
      wheel.material.opacity = active ? pulse : 0.25
      wheel.rotation.z += delta * (stepIndex === 3 ? 7 : stepIndex === 4 ? 2.5 : 4)
    })
  })

  return (
    <group position={[0, -0.025, 0]}>
      {[[-1.0, -0.03, -0.78], [-1.0, -0.03, 0.78], [1.0, -0.03, -0.78], [1.0, -0.03, 0.78]].map((p, i) => (
        <mesh key={i} ref={el => wheelRefs.current[i] = el} position={p} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.22, 0.035, 8, 32]} />
          <meshBasicMaterial color={stepIndex >= 2 ? '#35d7ff' : '#8da9bd'} transparent opacity={0.5} />
        </mesh>
      ))}
    </group>
  )
}

function SensorEffect({ stepIndex }) {
  return (
    <group>
      {stepIndex >= 1 && stepIndex < 4 && (
        <>
          <mesh position={[-1.15, 0.12, 0]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[1.15, 0.025, 8, 48]} />
            <meshBasicMaterial color="#39d8ff" />
          </mesh>
          <Html position={[-1.15, 1.25, 0]} center distanceFactor={8}>
            <div style={tagStyle('#39d8ff')}>WHEEL SPEED SENSORS</div>
          </Html>
        </>
      )}
      {stepIndex >= 2 && stepIndex < 4 && (
        <Html position={[1.7, 1.25, 0]} center distanceFactor={8}>
          <div style={tagStyle('#ffb547')}>ECU: LOCK-UP RISK</div>
        </Html>
      )}
      {stepIndex === 3 && (
        <Html position={[0.15, 0.35, 0]} center distanceFactor={8}>
          <div style={tagStyle('#ff5b5b')}>PRESSURE: RELEASE / HOLD / APPLY</div>
        </Html>
      )}
      {stepIndex === 4 && (
        <Html position={[0.4, 1.0, 0]} center distanceFactor={8}>
          <div style={tagStyle('#48e0a4')}>WHEELS KEEP ROTATING</div>
        </Html>
      )}
    </group>
  )
}

function BrakePulse({ stepIndex }) {
  const light = useRef()
  useFrame((state) => {
    if (light.current) {
      light.current.intensity = stepIndex === 3
        ? 1.2 + Math.abs(Math.sin(state.clock.elapsedTime * 12)) * 2.2
        : stepIndex === 4 ? 0.5 : 0.15
    }
  })
  return (
    <pointLight ref={light} position={[-1.7, 0.5, 0]} color="#ff493f" distance={4} />
  )
}

function Labels({ stepIndex }) {
  const messages = [
    'BRAKING STARTED',
    'MONITORING WHEEL SPEED',
    'ANTI-LOCK CONTROL DECISION',
    'BRAKE PRESSURE MODULATION',
    'STABLE WHEEL ROTATION'
  ]
  if (stepIndex < 0) return null
  const color = stepIndex === 4 ? '#48e0a4' : stepIndex >= 2 ? '#ffb547' : '#39d8ff'
  return (
    <Html position={[0, 2.0, 0]} center distanceFactor={9}>
      <div style={tagStyle(color)}>{messages[stepIndex]}</div>
    </Html>
  )
}

const tagStyle = (color) => ({
  color,
  background: 'rgba(7, 17, 29, 0.92)',
  border: `1px solid ${color}`,
  borderRadius: 8,
  padding: '8px 12px',
  fontSize: 13,
  fontWeight: 800,
  letterSpacing: '0.06em',
  whiteSpace: 'nowrap',
  boxShadow: `0 0 18px ${color}55`
})

export default function ABSSimulation3D({ stepIndex = -1 }) {
  return (
    <div style={{ width: '100%', height: 560, minHeight: 420, position: 'relative' }}>
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 3.1, 7.1], fov: 37 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={1.35} />
        <directionalLight position={[4, 7, 5]} intensity={2.2} />
        <pointLight position={[-4, 3, -3]} intensity={1.1} color="#54bfff" />
        <Road />
        <MovingCar stepIndex={stepIndex} />
        <WheelIndicators stepIndex={stepIndex} />
        <SensorEffect stepIndex={stepIndex} />
        <BrakePulse stepIndex={stepIndex} />
        <Labels stepIndex={stepIndex} />
      </Canvas>
    </div>
  )
}

useGLTF.preload('/models/car.glb')
