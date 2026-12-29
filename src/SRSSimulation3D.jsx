import { useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF, Html } from '@react-three/drei'
import { MathUtils, Box3, Vector3  } from 'three'

// XE 3D - sử dụng lại mô hình xe hiện tại
function MovingCar({ stepIndex }) {
  const carRef = useRef()
  const { scene } = useGLTF('/models/car.glb')
  const model = useMemo(() => {
  const cloned = scene.clone(true)

  cloned.traverse((child) => {
    if (!child.isMesh) return

    child.material = Array.isArray(child.material)
      ? child.material.map((mat) => mat.clone())
      : child.material.clone()

    const materials = Array.isArray(child.material)
      ? child.material
      : [child.material]
console.log('SO MAT:', child.geometry.attributes.position.count)
console.log('SO NHOM VAT LIEU:', child.material.length || 1)
console.log('TEN CAC GROUP:', child.geometry.groups)
console.log('MAU VAT LIEU XE:', child.material.color?.getHexString())    
console.log('MAU VAT LIEU XE:', child.material.color?.getHexString())
console.log('CHI TIET MESH:', {
      mesh: child.name,
      materials: materials.map((mat) => ({
        name: mat.name,
        color: mat.color?.getHexString(),
        opacity: mat.opacity,
        transparent: mat.transparent,
        roughness: mat.roughness,
        metalness: mat.metalness
      })),
      position: child.position.toArray()
    })
  })

  const box = new Box3().setFromObject(cloned)

  console.log('KICH THUOC XE:', box.min.toArray(), box.max.toArray())

  return cloned
}, [scene])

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
    <group rotation={[0, Math.PI / 2, 0]} scale={1.3}>
      <primitive object={model} />
      <Airbag stepIndex={stepIndex} />
    </group>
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
  <mesh ref={bagRef} position={[0, 0.02, -0.10]} scale={0.001}>
  <sphereGeometry args={[0.12, 32, 24]} />
  <meshStandardMaterial
    color="#f2f5f7"
    roughness={0.85}
  />
</mesh>
<pointLight ref={lightRef} position={[0, 0.05, -0.10]} color="#b9f3ff" intensity={0} distance={1} />     <Html position={[0, 0.35, 0.25]} center>
        <div style={{ color: '#ffffff', background: '#07516aee', border: '1px solid #55ddff', padding: '8px 13px', borderRadius: 6, fontWeight: 'bold', whiteSpace: 'nowrap', boxShadow: '0 0 16px #00bfff88' }}>
          {stepIndex === 3 ? 'AIRBAG DEPLOYMENT' : 'OCCUPANT PROTECTION'}
        </div>
      </Html>
    </group>
  )
}
function SRSCamera({ stepIndex }) {
  const { camera } = useThree()

  const normalPosition = useRef(new Vector3(0, 3, 6.2))
 const closePosition = useRef(new Vector3(0, 0.8, 1.4))

  useFrame((_, delta) => {
    const zoomIn = stepIndex >= 3

    const targetPosition = zoomIn
      ? closePosition.current
      : normalPosition.current

    camera.position.lerp(
      targetPosition,
      1 - Math.exp(-2 * delta)
    )

    camera.lookAt(0, zoomIn ? 0.15 : 0, 0)
  })

  return null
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
// KHUNG CẢNH CHÍNH CỦA MÔ PHỎNG SRS
function Scene({ stepIndex }) {
  return (
    <>
      <ambientLight intensity={1.2} />

      <directionalLight
        position={[5, 8, 5]}
        intensity={2}
      />

      <SRSCamera stepIndex={stepIndex} />

      <Road />

      <MovingCar stepIndex={stepIndex} />

      {stepIndex === 1 && <CollisionSensors />}

      {stepIndex === 2 && <ECUActivation />}

      <StageLabel stepIndex={stepIndex} />
    </>
  )
}
function AirbagInset({ stepIndex }) {
  const deployed = stepIndex >= 3

  return (
    <div className="airbag-inset">
      <div className="airbag-inset-header">
        <span>MINI SIMULATION</span>
        <span className={deployed ? 'airbag-active' : ''}>
          {stepIndex === 3
            ? 'AIRBAG DEPLOYING'
            : stepIndex === 4
              ? 'AIRBAG DEPLOYED'
              : 'AIRBAG STANDBY'}
        </span>
      </div>

      <svg viewBox="0 0 320 180" className="airbag-svg">
        {/* Khoang nội thất */}
        <path
          d="M25 145 L25 65 L75 25 L235 25 L290 75 L290 145"
          fill="#142b3d"
          stroke="#6b91a8"
          strokeWidth="3"
        />

        {/* Kính chắn gió */}
        <path
          d="M35 65 L80 32 L225 32 L278 75"
          fill="#24465b"
          stroke="#70a9c4"
          strokeWidth="2"
        />

        {/* Bảng điều khiển */}
        <path
          d="M35 112 L130 112 L155 132 L35 132 Z"
          fill="#526b7b"
        />

        {/* Vô lăng */}
        <circle cx="145" cy="105" r="19"
          fill="none" stroke="#a9c5d4" strokeWidth="5" />
        <circle cx="145" cy="105" r="5" fill="#a9c5d4" />

        {/* Ghế */}
        <path
          d="M235 65 L252 65 L260 105 L248 130 L220 130 L220 110 Z"
          fill="#496579"
          stroke="#91b4c8"
          strokeWidth="2"
        />

        {/* Người ngồi - đầu và thân */}
        <circle cx="205" cy="67" r="13" fill="#e0bd91" />
        <path
          d="M195 82 L220 82 L229 120 L194 120 Z"
          fill="#3979a0"
        />

        {/* Túi khí */}
        <ellipse
          cx="169"
          cy="91"
          rx={deployed ? 29 : 3}
          ry={deployed ? 34 : 3}
          fill="#f5c85b"
          stroke="#fff0ad"
          strokeWidth="2"
          style={{
            transition: 'all 0.8s ease',
            transformOrigin: '169px 91px'
          }}
        />

        {/* Chú thích */}
        <text x="160" y="165" textAnchor="middle"
          fill="#a9c8da" fontSize="10">
          SIDE VIEW - CABIN
        </text>
      </svg>

      <div className="airbag-inset-footer">
        {deployed
          ? 'Túi khí tạo vùng đệm bảo vệ người ngồi.'
          : 'Hệ thống đang ở trạng thái chờ.'}
      </div>
    </div>
  )
}

export default function SRSSimulation3D({ stepIndex = 0 }) {
  return (
    <div style={{ width: '100%', height: 560, position: 'relative' }}>
      <Canvas camera={{ position: [0, 3, 6.2], fov: 37 }}>
        <Scene stepIndex={stepIndex} />
      </Canvas>

      <div className="airbag-floating-panel">
        <AirbagInset stepIndex={stepIndex} />
      </div>
    </div>
  )
}

useGLTF.preload('/models/car.glb')
