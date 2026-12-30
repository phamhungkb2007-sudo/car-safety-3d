
import { Suspense, useState, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, useGLTF, Html } from '@react-three/drei'

// Xe 3D
function CarModel() {
  const { scene } = useGLTF('/models/car.glb')

  return <primitive object={scene} />
}

// Đường cao tốc và vạch kẻ chuyển động
function Highway() {
  const markings = useRef()
  const scenery = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime

    if (markings.current) {
      markings.current.position.z = -((t * 18) % 16)
    }

    if (scenery.current) {
      scenery.current.position.z = -((t * 18) % 12)
    }
  })

  return (
    <group>
      {/* Mặt đường */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.06, 0]}
      >
        <planeGeometry args={[11, 120]} />
        <meshStandardMaterial color="#30343b" roughness={0.9} />
      </mesh>

      {/* Lề đường */}
      {[-6, 6].map((x) => (
        <mesh
          key={x}
          position={[x, 0, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[3, 120]} />
          <meshStandardMaterial color="#68735b" />
        </mesh>
      ))}

      {/* Vạch kẻ đường chuyển động */}
      <group ref={markings}>
        {[-1.8, 1.8].map((x) =>
          Array.from({ length: 8 }, (_, i) => (
            <mesh
              key={`${x}-${i}`}
              position={[x, 0.005, -48 + i * 16]}
            >
              <boxGeometry args={[0.09, 0.025, 8]} />
              <meshStandardMaterial
                color="#ffffff"
                emissive="#ffffff"
                emissiveIntensity={0.15}
              />
            </mesh>
          ))
        )}
      </group>

      {/* Dải phân cách và lan can */}
      {[-5.6, 5.6].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.35, 0]}>
            <boxGeometry args={[0.18, 0.7, 120]} />
            <meshStandardMaterial color="#aeb7c2" metalness={0.5} />
          </mesh>
          <mesh position={[x, 0.75, 0]}>
            <boxGeometry args={[0.22, 0.08, 120]} />
            <meshStandardMaterial color="#e5e7eb" metalness={0.4} />
          </mesh>
        </group>
      ))}

      {/* Cây xanh hai bên đường */}
      <group ref={scenery}>
        {Array.from({ length: 10 }, (_, i) => (
          [-1, 1].map((side) => (
            <group
              key={`${side}-${i}`}
              position={[side * 9, 0, -54 + i * 12]}
            >
              <mesh position={[0, 1, 0]}>
                <cylinderGeometry args={[0.12, 0.2, 2, 8]} />
                <meshStandardMaterial color="#795438" />
              </mesh>

              <mesh position={[0, 2.5, 0]}>
                <coneGeometry args={[1.1, 2.8, 8]} />
                <meshStandardMaterial color="#24783b" />
              </mesh>

              <mesh position={[0, 3.5, 0]}>
                <coneGeometry args={[0.75, 2, 8]} />
                <meshStandardMaterial color="#32934b" />
              </mesh>
            </group>
          ))
        ))}
      </group>

      {/* Bầu trời và nền cảnh */}
      <mesh position={[0, -0.2, 0]}>
        <boxGeometry args={[200, 0.1, 200]} />
        <meshStandardMaterial color="#71845b" />
      </mesh>
    </group>
  )
}

// Điểm tương tác AEB
function AEBHotspots({ onSelect }) {
  const buttonStyle = {
    fontSize: '13px',
    padding: '6px 10px',
    background: '#2563eb',
    color: 'white',
    border: '2px solid white',
    borderRadius: '10px',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    fontWeight: 'bold'
  }

  return (
    <>
      <Html position={[0, 0.23, 0.25]} center distanceFactor={2}>
        <button
          className="aeb-hotspot"
          style={buttonStyle}
          onClick={(e) => {
            e.stopPropagation()
            onSelect('camera')
          }}
        >
          📷 Camera AEB
        </button>
      </Html>

      <Html position={[0, -0.16, 0.90]} center distanceFactor={2}>
        <button
          className="aeb-hotspot"
          style={buttonStyle}
          onClick={(e) => {
            e.stopPropagation()
            onSelect('radar')
          }}
        >
          📡 Radar AEB
        </button>
      </Html>
    </>
  )
}

// Cảnh mô phỏng
function Scene({ onSelect }) {
  return (
    <>
      <ambientLight intensity={1.4} />
      <directionalLight position={[5, 10, 5]} intensity={2} />

      <Highway />

      <Suspense fallback={null}>
        <CarModel />
        <AEBHotspots onSelect={onSelect} />
      </Suspense>
    </>
  )
}

export default function Car3D() {
  const [selected, setSelected] = useState(null)

  const info = {
    camera: {
      title: 'Camera AEB',
      description:
        'Camera phía trước xe ghi nhận hình ảnh môi trường giao thông, nhận diện phương tiện, người đi bộ và vật cản.'
    },
    radar: {
      title: 'Radar AEB',
      description:
        'Radar phía trước xe sử dụng sóng vô tuyến để phát hiện vật cản và hỗ trợ xác định khoảng cách, tốc độ tương đối.'
    }
  }

  return (
    <div className="car-3d" style={{ position: 'relative' }}>
      <Canvas camera={{ position: [0, 3.2, -7], fov: 55 }}>
        <Scene onSelect={setSelected} />

        <OrbitControls
          makeDefault
          target={[0, 0.5, 0]}
          enablePan={false}
          enableZoom={false}
          enableRotate={false}
        />
      </Canvas>

      {selected && (
        <div
          style={{
            position: 'absolute',
            bottom: '16px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 'min(320px, calc(100% - 32px))',
            boxSizing: 'border-box',
            padding: '14px',
            background: 'rgba(15, 23, 42, 0.96)',
            color: 'white',
            borderRadius: '12px',
            zIndex: 20,
            textAlign: 'center'
          }}
        >
          <h3>{info[selected].title}</h3>
          <p>{info[selected].description}</p>

          <button
            onClick={() => setSelected(null)}
            style={{
              background: '#dc2626',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            Đóng thông tin
          </button>
        </div>
      )}
    </div>
  )
}
