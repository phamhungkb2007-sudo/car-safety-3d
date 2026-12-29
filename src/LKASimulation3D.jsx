
import { useRef, useState, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'

function Car({ color = '#16b8d4', position = [0, 0.35, 2], carRef }) {
  return (
    <group ref={carRef} position={position}>
      {/* Thân xe */}
     <mesh>
  <boxGeometry args={[1.35, 0.45, 2.5]} />
  <meshBasicMaterial
    color={color}
    toneMapped={false}
  />
</mesh>

      {/* Cabin */}
      <mesh position={[0, 0.38, -0.15]}>
        <boxGeometry args={[1.05, 0.48, 1.2]} />
       <meshBasicMaterial color="#18364d" />
      </mesh>

      {/* Bánh xe */}
      {[-1, 1].map(x =>
        [-0.8, 0.8].map(z => (
          <mesh
            key={`${x}-${z}`}
            position={[x * 0.68, -0.18, z]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.22, 0.22, 0.15, 16]} />
            <meshStandardMaterial color="#101820" />
          </mesh>
        ))
      )}
    </group>
  )
}

function Road() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.15, 0]}>
        <planeGeometry args={[9, 30]} />
        <meshStandardMaterial color="#202a36" />
      </mesh>

      {/* Vạch phân làn */}
      {[-1.8, 1.8].map(x => (
        <mesh
          key={x}
          position={[x, -0.13, 0]}
        >
          <boxGeometry args={[0.045, 0.02, 30]} />
          <meshBasicMaterial color="#00d9ff" />
        </mesh>
      ))}

      {/* Vạch giữa đường */}
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh
          key={i}
          position={[0, -0.13, -13 + i * 2.5]}
        >
          <boxGeometry args={[0.045, 0.02, 1.2]} />
          <meshBasicMaterial color="#dce5eb" />
        </mesh>
      ))}
    </group>
  )
}


function Scene({ running, onStatus }) {
  const carRef = useRef()
  const timeRef = useRef(0)
  const offsetRef = useRef(0)
  const velocityRef = useRef(0)
  const statusRef = useRef('')

  useFrame((_, delta) => {
    if (!carRef.current) return

    if (!running) {
      timeRef.current = 0
      offsetRef.current = 0
      velocityRef.current = 0

      carRef.current.position.x = 0
      carRef.current.rotation.z = 0

      if (statusRef.current !== 'CHỜ KÍCH HOẠT') {
        statusRef.current = 'CHỜ KÍCH HOẠT'
        onStatus('CHỜ KÍCH HOẠT')
      }
      return
    }

    const dt = Math.min(delta, 0.033)
    timeRef.current += dt

    const phase = timeRef.current % 16

    // Xu hướng lệch làn tự nhiên
    let driftForce = 0

    if (phase > 2 && phase < 7) {
      driftForce = 0.45
    } else if (phase >= 9 && phase < 14) {
      driftForce = -0.45
    }

    // Xác định xe đã lệch khỏi vùng an toàn chưa
    const offset = offsetRef.current
    const isIntervening = Math.abs(offset) > 0.45

    // LKA tạo lực hỗ trợ đưa xe về trung tâm
    const correctionForce = isIntervening
      ? -offset * 7
      : 0

    // Tổng lực tác động lên xe
    const acceleration =
      driftForce + correctionForce - velocityRef.current * 3

    velocityRef.current += acceleration * dt
    offsetRef.current += velocityRef.current * dt

    // Giới hạn biên chuyển động
    offsetRef.current = Math.max(
      -1.1,
      Math.min(1.1, offsetRef.current)
    )

    // Cập nhật chuyển động xe
    carRef.current.position.x = offsetRef.current

    const targetRotation = -velocityRef.current * 0.12

    carRef.current.rotation.z +=
      (targetRotation - carRef.current.rotation.z) *
      Math.min(1, dt * 5)

    // Cập nhật trạng thái
    let nextStatus = 'DUY TRÌ LÀN ĐƯỜNG'

    if (isIntervening) {
      nextStatus = 'ĐANG CAN THIỆP'
    } else if (Math.abs(offsetRef.current) > 0.25) {
      nextStatus = 'PHÁT HIỆN LỆCH LÀN'
    }

    if (statusRef.current !== nextStatus) {
      statusRef.current = nextStatus
      onStatus(nextStatus)
    }
  })

  return (
    <>
      <ambientLight intensity={1.5} />
      <directionalLight position={[5, 8, 5]} intensity={2} />

      <Road />

     <Car
  color="#00bfff"
  position={[0, 0.35, 2]}
  carRef={carRef}
/>
    </>
  )
}


export default function LKASimulation3D({ running = false }) {
  const [status, setStatus] = useState('CHỜ KÍCH HOẠT')

  useEffect(() => {
    if (!running) setStatus('CHỜ KÍCH HOẠT')
  }, [running])

  return (
    <div style={{
      width: '100%',
      height: '560px',
      position: 'relative',
      background: '#071827',
      overflow: 'hidden',
      borderRadius: '12px'
    }}>
      <Canvas camera={{ position: [0, 7, 10], fov: 42 }}>
        <Scene running={running} onStatus={setStatus} />
      </Canvas>

      <div style={{
        position: 'absolute',
        top: 18,
        right: 18,
        padding: '16px',
        width: '210px',
        background: 'rgba(4, 20, 35, 0.92)',
        border: '1px solid #087d9c',
        borderRadius: '10px',
        color: '#d8f6ff',
        fontSize: '13px'
      }}>
        <strong style={{ color: '#00d9ff' }}>
          LKA SYSTEM MONITOR
        </strong>

        <p>HỆ THỐNG: GIỮ LÀN ĐƯỜNG</p>

        <p>TRẠNG THÁI:</p>

        <strong style={{ color: status === 'ĐANG CAN THIỆP' ? '#ffae42' : '#00d9ff' }}>
          {status}
        </strong>
      </div>
    </div>
  )
}
