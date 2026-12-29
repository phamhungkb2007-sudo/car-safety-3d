import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { useGLTF, Html } from '@react-three/drei'
import { MathUtils } from 'three'

// XE 3D - sử dụng lại mô hình xe hiện tại
function MovingCar({ stepIndex }) {
  const carRef = useRef()
  const { scene } = useGLTF('/models/car.glb')
  const model = useMemo(() => scene.clone(true), [scene])

  const positions = [-1.5, -0.9, -0.35, 0, 0]

  useFrame((_, delta) => {
    if (!carRef.current) return
    const index = Math.max(0, Math.min(stepIndex, 4))
    const target = stepIndex < 0 ? -1.5 : positions[index]
    carRef.current.position.x = MathUtils.damp(
      carRef.current.position.x,
      target,
      2.2,
      Math.min(delta, 0.05)
    )
  })

  return (
    <group ref={carRef} position={[-1.5, 0, 0]}>
      <primitive object={model} scale={1.3} rotation={[0, Math.PI / 2, 0]} />
    </group>
  )
}

function Road() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.15, 0]}>
        <planeGeometry args={[16, 7]} />
        <meshStandardMaterial color="#26384b" />
      </mesh>
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={i} position={[-6 + i * 1.7, -0.13, 0]}>
          <boxGeometry args={[0.95, 0.035, 0.12]} />
          <meshStandardMaterial color="#d8e5f2" />
        </mesh>
      ))}
    </group>
  )
}

// BƯỚC 2: CẢM BIẾN PHÁT HIỆN VA CHẠM
function CollisionSensors() {
  const ringRef = useRef()
  useFrame((state) => {
    if (ringRef.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 6) * 0.12
      ringRef.current.scale.setScalar(pulse)
    }
  })

  return (
    <group>
      <mesh ref={ringRef} position={[-0.2, 0.75, 0]}>
        <torusGeometry args={[0.55, 0.035, 12, 48]} />
        <meshBasicMaterial color="#ffb52e" />
      </mesh>
      <Html position={[-0.2, 1.55, 0]} center>
        <div style={{ color: '#ffcf70', background: '#382609ee', border: '1px solid #ffb52e', padding: '7px 12px', borderRadius: 6, fontWeight: 'bold', whiteSpace: 'nowrap' }}>
          COLLISION DETECTED
        </div>
      </Html>
    </group>
  )
}

// BƯỚC 3: ECU KÍCH HOẠT HỆ THỐNG SRS
function ECUActivation() {
  return (
    <group>
      <pointLight position={[0, 1.1, 0]} color="#00c8ff" intensity={2.5} distance={3} />
      <mesh position={[0, 0.8, 0]}>
        <octahedronGeometry args={[0.28, 0]} />
        <meshBasicMaterial color="#00d9ff" wireframe />
      </mesh>
      <Html position={[0, 1.55, 0]} center>
        <div style={{ color: '#8beaff', background: '#062b3bee', border: '1px solid #00d9ff', padding: '7px 12px', borderRadius: 6, fontWeight: 'bold', whiteSpace: 'nowrap' }}>
          SRS ECU ACTIVATED
        </div>
      </Html>
    </group>
  )
}

// BƯỚC 4-5: TÚI KHÍ PHỒNG LÊN VÀ HẤP THỤ LỰC
function Airbag({ stepIndex }) {
  const bagRef = useRef()
  const lightRef = useRef()

  useFrame((_, delta) => {
    if (!bagRef.current) return
    const target = stepIndex >= 3 ? (stepIndex === 3 ? 1 : 1.08) : 0.001
    const next = MathUtils.damp(bagRef.current.scale.x, target, 7, Math.min(delta, 0.05))
    bagRef.current.scale.set(next, next, next)
    if (lightRef.current) {
      lightRef.current.intensity = stepIndex >= 3 ? 1.2 : 0
    }
  })

  return (
    <group>
      <mesh ref={bagRef} position={[0.15, 0.92, 0]} scale={0.001}>
        <sphereGeometry args={[0.48, 32, 24]} />
        <meshStandardMaterial color="#f2f5f7" roughness={0.85} />
      </mesh>
      <pointLight ref={lightRef} position={[0.15, 1.1, 0.3]} color="#b9f3ff" intensity={0} distance={2.5} />
      <Html position={[0.15, 1.65, 0]} center>
        <div style={{ color: '#ffffff', background: '#07516aee', border: '1px solid #55ddff', padding: '8px 13px', borderRadius: 6, fontWeight: 'bold', whiteSpace: 'nowrap', boxShadow: '0 0 16px #00bfff88' }}>
          {stepIndex === 3 ? 'AIRBAG DEPLOYMENT' : 'OCCUPANT PROTECTION'}
        </div>
      </Html>
    </group>
  )
}

function StageLabel({ stepIndex }) {
  const labels = [
    { text: 'SRS SYSTEM READY', color: '#65e6a5' },
    { text: 'COLLISION DETECTED', color: '#ffbd45' },
    { text: 'SRS ECU ACTIVATED', color: '#55ddff' },
    { text: 'AIRBAG DEPLOYMENT', color: '#55ddff' },
    { text: 'OCCUPANT PROTECTION', color: '#65e6a5' }
  ]
  const label = labels[Math.max(0, Math.min(stepIndex, 4))]
  return (
    <Html position={[0, 2.25, 0]} center>
      <div style={{ color: label.color, background: '#071b2ddd', border: `1px solid ${label.color}`, padding: '6px 11px', borderRadius: 6, fontWeight: 'bold', fontSize: 13, whiteSpace: 'nowrap' }}>
        {label.text}
      </div>
    </Html>
  )
}

export default function SRSSimulation3D({ stepIndex = 0 }) {
  return (
    <div style={{ width: '100%', height: '560px' }}>
      <Canvas camera={{ position: [0, 3, 6.2], fov: 32 }} dpr={[1, 2]}>
        <ambientLight intensity={1.5} />
        <directionalLight position={[5, 8, 5]} intensity={2} />
        <Road />
        {stepIndex === 1 && <CollisionSensors />}
        {stepIndex === 2 && <ECUActivation />}
        {(stepIndex === 3 || stepIndex === 4) && <Airbag stepIndex={stepIndex} />}
        <MovingCar stepIndex={stepIndex} />
        <StageLabel stepIndex={stepIndex} />
      </Canvas>
    </div>
  )
}

useGLTF.preload('/models/car.glb')
