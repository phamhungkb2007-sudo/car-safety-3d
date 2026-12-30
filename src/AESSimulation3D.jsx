import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { useGLTF, Html } from '@react-three/drei'
import { MathUtils, MeshStandardMaterial } from 'three'
import HighwayEnvironment from './HighwayEnvironment'

// XE 3D TỰ ĐỘNG ĐÁNH LÁI

function MovingCar({ stepIndex }) {
  const carRef = useRef()
  const motionRef = useRef({
    step: stepIndex,
    elapsed: 0,
    startX: 10
  })

  const { scene } = useGLTF('/models/car.glb')
  const model = useMemo(() => scene.clone(true), [scene])

  const targetZ =
  stepIndex === 2 || stepIndex === 3
    ? -1.1
    : 0

  useFrame((_, delta) => {
    if (!carRef.current) return

    const car = carRef.current
    const dt = Math.min(delta, 0.05)

    // Bắt đầu một chuyển động mới khi sang bước khác
    if (motionRef.current.step !== stepIndex) {
      motionRef.current.step = stepIndex
      motionRef.current.elapsed = 0
      motionRef.current.startX = car.position.x
    }

    // Xe đen giữ nguyên vị trí X, chỉ đánh lái theo trục Z
car.position.x = -2.8

    const returnToLane =
  stepIndex === 4 &&
  motionRef.current.elapsed > 2.5

const finalZ = returnToLane ? 0 : targetZ

car.position.z = MathUtils.damp(
  car.position.z,
  finalZ,
  1.5,
  dt
)

    const targetRotation =
  stepIndex === 2 ? 0.22 :
  stepIndex === 3 ? -0.16 : 0
    car.rotation.x = MathUtils.damp(
      car.rotation.x,
      targetRotation,
      3,
      dt
    )
  })

  return (
    <group ref={carRef} position={[-2.8, 0, 0]}>
      <primitive
        object={model}
        scale={1.3}
        rotation={[0, Math.PI / 2, 0]}
      />
    </group>
  )
}

// XE ĐỎ - VẬT CẢN DI ĐỘNG
function StationaryCar({ stepIndex }) {
  const warningRef = useRef()
  const carRef = useRef()
  const motionRef = useRef({
    step: stepIndex,
    elapsed: 0,
    startX: 4
  })

  const { scene } = useGLTF('/models/car.glb')

  const model = useMemo(() => {
    const clonedModel = scene.clone(true)

    clonedModel.traverse((obj) => {
      if (obj.isMesh) {
        obj.material = new MeshStandardMaterial({
          color: '#ff0000',
          roughness: 0.65,
          metalness: 0,
          emissive: '#660000',
          emissiveIntensity: 0.25
        })
      }
    })

    return clonedModel
  }, [scene])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)

    if (warningRef.current) {
      warningRef.current.material.opacity =
        0.3 + Math.abs(Math.sin(state.clock.elapsedTime * 5)) * 0.7
    }

    if (!carRef.current) return

    const car = carRef.current

    
// Theo dõi khi chuyển bước
if (motionRef.current.step !== stepIndex) {
  motionRef.current.step = stepIndex

  if (stepIndex === 1) {
    motionRef.current.elapsed = 0
  }
}

// Bước 1: xe đỏ tiến vào
if (stepIndex === 0) {
  car.position.x = 6
}

if (stepIndex === 1) {
  motionRef.current.elapsed += dt

  const progress = Math.min(
    motionRef.current.elapsed / 3,
    1
  )

  const smoothProgress =
    progress * progress * (3 - 2 * progress)

  car.position.x = 6 - smoothProgress * 6
}

// Bước 2 và 3: xe đỏ đứng yên
if (stepIndex === 2) {
  // Giữ nguyên vị trí
}

// Bước 4 và 5: xe đỏ trôi cùng tốc độ đường
if (stepIndex >= 3) {
  car.position.x -= 3 * dt
}

  })

  return (
    <group
      ref={carRef}
      position={[4, 0, 0]}
      rotation={[0, Math.PI / 2, 0]}
    >
      <primitive object={model} scale={1.3} />

      <mesh ref={warningRef} position={[0, 1.5, 0]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshBasicMaterial
          color="#ff0000"
          transparent
          opacity={1}
          toneMapped={false}
        />
      </mesh>
    </group>
  )
}

         
// QUỸ ĐẠO ĐÁNH LÁI TRÁNH VẬT CẢN
function AvoidancePath() {
  return (
    <group>
      {/* Đoạn đường chuyển hướng */}
      <mesh
        position={[-1.55, 0.035, -0.65]}
        rotation={[0, 0.65, 0]}
      >
        <boxGeometry args={[2.1, 0.025, 0.07]} />
        <meshBasicMaterial color="#00ff88" />
      </mesh>

      {/* Đoạn đường tránh vật cản */}
      <mesh position={[0.1, 0.035, -1.45]}>
        <boxGeometry args={[3.1, 0.025, 0.07]} />
        <meshBasicMaterial color="#00ff88" />
      </mesh>

      {/* Đoạn đường trở về làn */}
      <mesh
        position={[1.8, 0.035, -0.8]}
        rotation={[0, -0.65, 0]}
      >
        <boxGeometry args={[2.1, 0.025, 0.07]} />
        <meshBasicMaterial color="#00ff88" />
      </mesh>
    </group>
  )
}
// VẬT CẢN TRÊN ĐƯỜNG
function Obstacle() {
  return (
    <group position={[1.5, 0, 0]}>
      <mesh position={[0, 0.35, 0]} castShadow>
        <boxGeometry args={[0.9, 0.7, 1.1]} />
        <meshStandardMaterial color="#d94b27" roughness={0.85} />
      </mesh>

      <mesh position={[0, 0.73, 0]}>
        <boxGeometry args={[0.65, 0.08, 0.8]} />
        <meshStandardMaterial color="#ffb52e" />
      </mesh>

      <Html position={[0, 1.2, 0]} center>
        <div style={{
          color: 'white',
          background: '#a52b16',
          padding: '5px 9px',
          borderRadius: 5,
          fontSize: 13,
          fontWeight: 'bold',
          whiteSpace: 'nowrap'
        }}>
          VẬT CẢN
        </div>
      </Html>
    </group>
  )
}

// HIỆU ỨNG CAMERA VÀ RADAR
function DetectionEffect() {
  const radarRef = useRef()

  useFrame((_, delta) => {
    if (radarRef.current) {
      radarRef.current.rotation.y += delta * 1.5
    }
  })

  return (
    <group>
      {/* VÙNG QUÉT RADAR */}
      <mesh
        position={[-0.2, 0.08, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[2.1, 48, -Math.PI / 3, Math.PI / 1.5]} />
        <meshBasicMaterial
          color="#00cfff"
          transparent
          opacity={0.2}
          side={2}
          depthWrite={false}
        />
      </mesh>

      {/* CÁC VÒNG SÓNG RADAR */}
      <group ref={radarRef} position={[-0.2, 0.12, 0]}>
        {[0.7, 1.3, 1.9].map((radius, index) => (
          <mesh
            key={index}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[radius, radius + 0.025, 64, 1, -Math.PI / 3, Math.PI / 1.5]} />
            <meshBasicMaterial
              color="#00e5ff"
              transparent
              opacity={0.8}
              side={2}
            />
          </mesh>
        ))}
      </group>

      {/* TIA QUÉT */}
      <mesh
        position={[-0.2, 0.13, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.02, 0.035, 64, 1, -Math.PI / 3, Math.PI / 1.5]} />
        <meshBasicMaterial color="#00e5ff" />
      </mesh>

      <Html position={[-0.3, 1.3, 0]} center>
        <div style={{
          color: '#00e5ff',
          background: '#06243acc',
          border: '1px solid #00cfff',
          padding: '7px 11px',
          borderRadius: 6,
          fontWeight: 'bold',
          fontSize: 14,
          whiteSpace: 'nowrap'
        }}>
          CAMERA + RADAR SCANNING
        </div>
      </Html>
    </group>
  )
}

// ECU TÍNH TOÁN HƯỚNG TRÁNH
function ECUEffect() {
  return (
    <group>

      <Html fullscreen>
        <div style={{
  position: 'absolute',
  top: '15px',
  left: '15px',
  color: '#ffffff',
  background: 'rgba(3, 35, 45, 0.95)',
  border: '1px solid #00d9ff',
  padding: '7px 10px',
  borderRadius: 8,
  fontWeight: 'bold',
  fontSize: 11,
  lineHeight: 1.6,
  textAlign: 'left',
  whiteSpace: 'nowrap',
  boxShadow: '0 0 10px #00d9ff'
}}>
          <div style={{ color: '#ffbd45' }}>
            ECU: ĐÃ PHÂN TÍCH VẬT CẢN
          </div>
          <div style={{ color: '#00ff88' }}>
            AES ACTIVE – SẴN SÀNG ĐÁNH LÁI
          </div>
          <div style={{ color: '#00ff88' }}>
            AES: ĐANG ĐÁNH LÁI TỰ ĐỘNG
          </div>
        </div>
      </Html>
    </group>
  )
}

// HIỆU ỨNG ĐÁNH LÁI
function SteeringEffect() {
  const arrowRef = useRef()

  useFrame((state) => {
    if (arrowRef.current) {
      const opacity =
        0.3 + Math.abs(Math.sin(state.clock.elapsedTime * 4)) * 0.7

      arrowRef.current.traverse((child) => {
        if (child.isMesh && child.material) {
          const materials = Array.isArray(child.material)
            ? child.material
            : [child.material]

          materials.forEach((material) => {
            material.opacity = opacity
          })
        }
      })
    }
  })

  return (
    <group>
      {/* MŨI TÊN CHỈ HƯỚNG ĐÁNH LÁI */}
      <group
        ref={arrowRef}
        position={[-0.3, 0.09, -0.9]}
      >
        <mesh position={[0, 0, -0.55]}>
          <boxGeometry args={[0.18, 0.035, 1.1]} />
          <meshBasicMaterial
            color="#00ff66"
            transparent
            opacity={1}
            toneMapped={false}
            depthWrite={false}
          />
        </mesh>

        <mesh
          position={[0, 0, -1.2]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <coneGeometry args={[0.32, 0.55, 3]} />
          <meshBasicMaterial
            color="#00ff66"
            transparent
            opacity={1}
            toneMapped={false}
            depthWrite={false}
          />
        </mesh>
      </group>

      
    </group>
  )
}

// XE VƯỢT QUA VẬT CẢN
function PassingEffect() {
  return (
    <Html position={[-0.2, 2.1, -1.5]} center>
      <div style={{
        color: '#00e5ff',
        background: '#07334a',
        border: '1px solid #00cfff',
        padding: '7px 10px',
        borderRadius: 6,
        fontWeight: 'bold',
        fontSize: 13,
        whiteSpace: 'nowrap'
      }}>
        ĐANG VƯỢT QUA VẬT CẢN
      </div>
    </Html>
  )
}

function ReturnEffect() {
  return (
    <Html position={[-0.3, 2.1, 0]} center>
      <div style={{
        color: '#00ff99',
        background: '#073d2c',
        border: '1px solid #00ff99',
        padding: '7px 10px',
        borderRadius: 6,
        fontWeight: 'bold',
        fontSize: 13,
        whiteSpace: 'nowrap'
      }}>
        ✓ ĐÃ TRÁNH VẬT CẢN AN TOÀN
      </div>
    </Html>
  )
}

// MÔ PHỎNG AES
export default function AESSimulation3D({ stepIndex = -1 }) {
  return (
    <div style={{ width: '100%', height: '560px' }}>
      <Canvas
        camera={{
          position: [0, 10, 0.01],
          up: [0, 0, -1],
          fov: 45
        }}
        dpr={[1, 2]}
      >
        <ambientLight intensity={1.5} />
        <directionalLight position={[5, 8, 5]} intensity={2} />

        <HighwayEnvironment
  direction="x"
  speed={stepIndex === 2 ? 0 : 3}
/>

        {stepIndex >= 0 && (
          <StationaryCar stepIndex={stepIndex} />
        )}

        <MovingCar stepIndex={stepIndex} />


        {stepIndex === 0 && <DetectionEffect />}
        {stepIndex === 1 && <ECUEffect />}
        {stepIndex === 1 && <SteeringEffect />}
        {stepIndex === 2 && <SteeringEffect />}
        {stepIndex === 3 && <PassingEffect />}
        {stepIndex === 4 && <ReturnEffect />}
      </Canvas>
    </div>
  )
}

useGLTF.preload('/models/car.glb')

