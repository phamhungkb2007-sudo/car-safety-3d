import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Text, useGLTF } from '@react-three/drei'
import * as THREE from 'three'

function MovingCar({ stepIndex }) {
  const group = useRef()
  const { scene } = useGLTF('/models/car.glb')
  const car = useMemo(() => scene.clone(), [scene])

  useFrame((state) => {
    if (!group.current) return

    const t = state.clock.getElapsedTime()
    const unstable = stepIndex >= 1 && stepIndex <= 3
    const corrected = stepIndex >= 4

    // Mô phỏng xe lệch hướng rồi dần trở lại quỹ đạo ổn định.
    const drift = unstable ? Math.sin(t * 2.2) * 0.22 : 0
    const correction = corrected ? Math.sin(t * 1.2) * 0.025 : 0

    group.current.position.x = drift + correction
    group.current.rotation.y = unstable
      ? Math.sin(t * 2.2) * 0.16
      : corrected
        ? Math.sin(t * 1.2) * 0.025
        : 0
  })

  return (
    <group ref={group} position={[0, 0.12, 0]}>
      <primitive object={car} scale={0.85} />
    </group>
  )
}

function Road() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]}>
        <planeGeometry args={[8, 12]} />
        <meshStandardMaterial color="#182b3b" roughness={0.9} />
      </mesh>

      {[-1.35, 1.35].map((x) => (
        <mesh
          key={x}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[x, -0.025, 0]}
        >
          <planeGeometry args={[0.045, 12]} />
          <meshBasicMaterial color="#8aa6b8" />
        </mesh>
      ))}

      {Array.from({ length: 7 }, (_, i) => (
        <mesh
          key={i}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -0.02, -4.8 + i * 1.6]}
        >
          <planeGeometry args={[0.07, 0.8]} />
          <meshBasicMaterial color="#d5e5ee" />
        </mesh>
      ))}
    </group>
  )
}

function WheelBrakeEffects({ stepIndex }) {
  const active = stepIndex === 3

  return (
    <group>
      {[
        [-0.82, 0.28, 0.72],
        [0.82, 0.28, 0.72],
        [-0.82, 0.28, -0.72],
        [0.82, 0.28, -0.72]
      ].map((position, index) => (
        <group key={index} position={position}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.25, 0.035, 8, 32]} />
            <meshBasicMaterial
              color={active ? '#35e6ff' : '#3988a8'}
              transparent
              opacity={active ? 0.95 : stepIndex >= 1 ? 0.35 : 0.12}
            />
          </mesh>
          {active && (
            <pointLight color="#28dfff" intensity={0.7} distance={1.1} />
          )}
        </group>
      ))}
    </group>
  )
}

function StatusLabels({ stepIndex }) {
  return (
    <group>
      {stepIndex >= 1 && stepIndex < 4 && (
        <Text
          position={[-2.15, 1.55, 0]}
          fontSize={0.19}
          color="#54dfff"
          anchorX="left"
          outlineWidth={0.012}
          outlineColor="#071522"
        >
          STABILITY RISK DETECTED
        </Text>
      )}

      {stepIndex >= 2 && stepIndex < 4 && (
        <Text
          position={[1.25, 1.55, 0]}
          fontSize={0.19}
          color="#ffd166"
          anchorX="left"
          outlineWidth={0.012}
          outlineColor="#071522"
        >
          ECU ANALYZING
        </Text>
      )}

      {stepIndex === 3 && (
        <Text
          position={[0, 1.95, 0]}
          fontSize={0.18}
          color="#35e6ff"
          anchorX="center"
          outlineWidth={0.012}
          outlineColor="#071522"
        >
          SELECTIVE WHEEL BRAKING
        </Text>
      )}

      {stepIndex === 4 && (
        <Text
          position={[0, 1.65, 0]}
          fontSize={0.2}
          color="#65f0a5"
          anchorX="center"
          outlineWidth={0.012}
          outlineColor="#071522"
        >
          VEHICLE STABILITY RESTORED
        </Text>
      )}
    </group>
  )
}

function Scene({ stepIndex }) {
  return (
    <>
      <color attach="background" args={['#071522']} />
      <ambientLight intensity={1.15} />
      <directionalLight position={[3, 5, 4]} intensity={2} />
      <pointLight position={[-3, 2, -2]} color="#168dff" intensity={1.1} />

      <Road />
      <MovingCar stepIndex={stepIndex} />
      <WheelBrakeEffects stepIndex={stepIndex} />
      <StatusLabels stepIndex={stepIndex} />

      <Text
        position={[0, 0.035, -5.25]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.22}
        color="#9bb8ca"
        anchorX="center"
      >
        ESP CONTROL ZONE
      </Text>
    </>
  )
}

export default function ESPSimulation3D({ stepIndex = -1 }) {
  return (
    <div style={{ width: '100%', height: '560px' }}>
      <Canvas camera={{ position: [0, 3.1, 7.1], fov: 37 }}>
        <Scene stepIndex={stepIndex} />
      </Canvas>
    </div>
  )
}

useGLTF.preload('/models/car.glb')
