
import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { useGLTF, Html } from '@react-three/drei'
import { MathUtils, Shape } from 'three'

// XE 3D
function MovingCar({ stepIndex }) {
  const carRef = useRef()
  const { scene } = useGLTF('/models/car.glb')
  const model = useMemo(() => scene.clone(true), [scene])

  const positions = [-2.8, -2.2, -1.4, -0.25, -0.25]

  useFrame((state, delta) => {
    if (!carRef.current) return

    const index = Math.max(0, Math.min(stepIndex, 4))
    const target = stepIndex < 0 ? -2.8 : positions[index]

    carRef.current.position.x = MathUtils.damp(
      carRef.current.position.x,
      target,
      2.4,
      Math.min(delta, 0.05)
    )
  })

  return (
    <group ref={carRef} position={[-2.8, 0, 0]}>
      <primitive
        object={model}
        scale={1.3}
        rotation={[0, Math.PI / 2, 0]}
      />

      {/* Đèn phanh bổ sung */}
      {stepIndex === 3 || stepIndex === 4 ? (
        <>
          <pointLight
            position={[-0.9, 0.5, -0.35]}
            color="#ff0000"
            intensity={3}
            distance={3}
          />
          <pointLight
            position={[-0.9, 0.5, 0.35]}
            color="#ff0000"
            intensity={3}
            distance={3}
          />
        </>
      ) : null}
    </group>
  )
}

// MẶT ĐƯỜNG VÀ VẬT CẢN
function Road({ stepIndex }) {
  const obstacleRef = useRef()

  useFrame((state) => {
    if (obstacleRef.current && stepIndex === 1) {
      const pulse = 0.5 + Math.sin(state.clock.elapsedTime * 5) * 0.5
      obstacleRef.current.material.emissiveIntensity = 0.3 + pulse
    }
  })

  return (
    <>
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

      <mesh position={[2.5, 0.65, 0]}>
        <boxGeometry args={[0.85, 1.3, 1.0]} />
        <meshStandardMaterial
          color={stepIndex >= 2 ? '#ff2222' : '#ff4545'}
          emissive={stepIndex >= 2 ? '#ff1111' : '#8b1111'}
          emissiveIntensity={0.4}
        />
      </mesh>

      {/* Khung nhận diện vật cản */}
      {stepIndex >= 1 && (
        <mesh position={[2.5, 0.65, 0]}>
          <boxGeometry args={[1.1, 1.55, 1.2]} />
          <meshBasicMaterial
            color={stepIndex >= 2 ? '#ff3333' : '#ffb52e'}
            wireframe
          />
        </mesh>
      )}
    </>
  )
}

// VÙNG RADAR VÀ CAMERA
function SensorZones() {
  const radarShape = useMemo(() => {
    const shape = new Shape()
    shape.moveTo(0, 0)
    shape.lineTo(5.2, -2.0)
    shape.lineTo(5.2, 2.0)
    shape.closePath()
    return shape
  }, [])

  const cameraShape = useMemo(() => {
    const shape = new Shape()
    shape.moveTo(0, 0)
    shape.lineTo(5.0, -1.1)
    shape.lineTo(5.0, 1.1)
    shape.closePath()
    return shape
  }, [])

  return (
    <group>
      <mesh
        position={[-2.35, -0.12, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <shapeGeometry args={[radarShape]} />
        <meshBasicMaterial
          color="#00aaff"
          transparent
          opacity={0.28}
          depthWrite={false}
          side={2}
        />
      </mesh>

      <mesh
        position={[-2.35, -0.105, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <shapeGeometry args={[cameraShape]} />
        <meshBasicMaterial
          color="#00ff88"
          transparent
          opacity={0.32}
          depthWrite={false}
          side={2}
        />
      </mesh>

      <Html position={[0, 0.15, 0]} center>
        <div style={{
          color: '#00e5ff',
          background: '#071b2dcc',
          padding: '5px 9px',
          borderRadius: 5,
          fontSize: 14,
          whiteSpace: 'nowrap'
        }}>
          RADAR + CAMERA SCANNING
        </div>
      </Html>
    </group>
  )
}

// BƯỚC 2: ĐÁNH GIÁ NGUY CƠ
function RiskDetection() {
  return (
    <group>
      <mesh position={[0.45, -0.105, 0]}>
        <boxGeometry args={[3.8, 0.025, 0.045]} />
        <meshBasicMaterial color="#ffb52e" />
      </mesh>

      <mesh position={[-1.45, -0.08, 0]}>
        <sphereGeometry args={[0.09, 16, 16]} />
        <meshBasicMaterial color="#ffb52e" />
      </mesh>

      <mesh position={[2.35, -0.08, 0]}>
        <sphereGeometry args={[0.09, 16, 16]} />
        <meshBasicMaterial color="#ffb52e" />
      </mesh>

      <Html position={[0.4, 0.4, 0]} center>
        <div style={{
          color: '#ffbd45',
          background: '#382609eF',
          border: '1px solid #ffb52e',
          padding: '7px 12px',
          borderRadius: 6,
          fontWeight: 'bold',
          fontSize: 15,
          whiteSpace: 'nowrap'
        }}>
          ⚠ NGUY CƠ VA CHẠM
        </div>
      </Html>
    </group>
  )
}

// BƯỚC 3: CẢNH BÁO NGƯỜI LÁI
function DriverWarning() {
  const warningRef = useRef()

  useFrame((state) => {
    if (warningRef.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 7) * 0.12
      warningRef.current.scale.setScalar(pulse)
    }
  })

  return (
    <group>
      <mesh ref={warningRef} position={[0.3, 1.5, 0]}>
        <sphereGeometry args={[0.28, 24, 24]} />
        <meshBasicMaterial color="#ff2020" />
      </mesh>

      <Html position={[0.3, 1.5, 0]} center>
        <div style={{
          color: 'white',
          background: '#bd1010',
          border: '2px solid #ff5555',
          padding: '9px 15px',
          borderRadius: 7,
          fontWeight: 'bold',
          fontSize: 16,
          whiteSpace: 'nowrap',
          boxShadow: '0 0 18px #ff2222'
        }}>
          ⚠ COLLISION WARNING!
        </div>
      </Html>

      <pointLight
        position={[0.3, 1, 0]}
        color="red"
        intensity={3}
        distance={4}
      />
    </group>
  )
}

// BƯỚC 4: KÍCH HOẠT PHANH
function BrakeEffect() {
  const lightRef = useRef()

  useFrame((state) => {
    if (lightRef.current) {
      lightRef.current.intensity =
        2 + Math.sin(state.clock.elapsedTime * 10) * 1
    }
  })

  return (
    <group>
      <pointLight
        ref={lightRef}
        position={[-0.7, 0.5, 0]}
        color="#ff0000"
        intensity={3}
        distance={5}
      />

      <mesh position={[-0.8, -0.09, 0]}>
        <boxGeometry args={[1.1, 0.025, 1.5]} />
        <meshBasicMaterial
          color="#ff2424"
          transparent
          opacity={0.45}
        />
      </mesh>

      <Html position={[0.3, 1.5, 0]} center>
        <div style={{
          color: 'white',
          background: '#b80000',
          padding: '8px 14px',
          borderRadius: 6,
          fontWeight: 'bold',
          fontSize: 16,
          whiteSpace: 'nowrap'
        }}>
          BRAKING SYSTEM ACTIVE
        </div>
      </Html>
    </group>
  )
}

// BƯỚC 5: XE ĐÃ DỪNG
function StoppedEffect() {
  return (
    <group>
      <mesh
        position={[0.3, -0.105, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.5, 0.57, 48]} />
        <meshBasicMaterial
          color="#00ff88"
          transparent
          opacity={0.9}
          side={2}
        />
      </mesh>

      <Html position={[0.3, 1.5, 0]} center>
        <div style={{
          color: '#00ff99',
          background: '#073d2c',
          border: '1px solid #00ff99',
          padding: '9px 15px',
          borderRadius: 7,
          fontWeight: 'bold',
          fontSize: 16,
          whiteSpace: 'nowrap'
        }}>
          ✓ VEHICLE STOPPED
        </div>
      </Html>
    </group>
  )
}

// MÔ PHỎNG AEB
function AEBSimulation3D({ stepIndex }) {
  return (
    <div style={{ width: '100%', height: '560px' }}>
  <Canvas
    camera={{
      position: [0, 3.0, 6.2],
      fov: 32
    }}
        dpr={[1, 2]}
      >
        <ambientLight intensity={1.5} />
        <directionalLight position={[5, 8, 5]} intensity={2} />

        <Road stepIndex={stepIndex} />

        {stepIndex === 0 && <SensorZones />}
        {stepIndex === 1 && <RiskDetection />}
        {stepIndex === 2 && <DriverWarning />}
        {stepIndex === 3 && <BrakeEffect />}
        {stepIndex === 4 && <StoppedEffect />}

        <MovingCar stepIndex={stepIndex} />
      </Canvas>
    </div>
  )
}

useGLTF.preload('/models/car.glb')

export default AEBSimulation3D
