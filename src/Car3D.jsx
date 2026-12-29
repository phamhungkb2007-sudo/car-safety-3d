
import { Suspense, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Bounds, useGLTF, Html } from '@react-three/drei'

function CarModel() {
  const { scene } = useGLTF('/models/car.glb')

  return (
    <Bounds fit clip observe margin={1.3}>
      <primitive object={scene} />
    </Bounds>
  )
}

function AEBHotspots({ onSelect }) {
  return (
    <>
      {/* Camera AEB - khu vực kính lái */}
      <Html position={[0, 0.23, 0.25]} center distanceFactor={2}>
        <button
        className="aeb-hotspot"
          onClick={(e) => {
            e.stopPropagation()
            onSelect('camera')
          }}
          style={{
            fontSize: '13px',
padding: '6px 10px',
lineHeight: '1.2',
  background: '#2563eb',
  color: 'white',
  border: '2px solid white',
  borderRadius: '10px',
  padding: '6px 10px',
  fontSize: '13px',
  lineHeight: '1.2',
  cursor: 'pointer',
  whiteSpace: 'nowrap',
  fontWeight: 'bold',
  width: 'auto',
  minWidth: '0'
}}
        >
          📷 Camera AEB
        </button>
      </Html>

      {/* Radar AEB - khu vực cản trước */}
      <Html position={[0, -0.16, 0.90]} center distanceFactor={2}>
        <button
        className="aeb-hotspot"
          onClick={(e) => {
            e.stopPropagation()
            onSelect('radar')
          }}
          style={{
            fontSize: '13px',
padding: '6px 10px',
lineHeight: '1.2',
  background: '#2563eb',
  color: 'white',
  border: '2px solid white',
  borderRadius: '10px',
  padding: '6px 10px',
  fontSize: '13px',
  lineHeight: '1.2',
  cursor: 'pointer',
  whiteSpace: 'nowrap',
  fontWeight: 'bold',
  width: 'auto',
  minWidth: '0'
}}
        >
          📡 Radar AEB
        </button>
      </Html>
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
      <Canvas camera={{ position: [5, 3, 6], fov: 45 }}>
        <ambientLight intensity={1.5} />
        <directionalLight position={[5, 8, 5]} intensity={2} />
        <directionalLight position={[-5, 3, -5]} intensity={1} />

        <Suspense fallback={null}>
          <CarModel />
          <AEBHotspots onSelect={setSelected} />
        </Suspense>

        <OrbitControls
          makeDefault
          enablePan={false}
          minDistance={2}
          maxDistance={12}
          autoRotate={!selected}
          autoRotateSpeed={1}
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
