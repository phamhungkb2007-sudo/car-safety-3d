
import { useRef, useState, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function Car({ color = '#00bfff', position = [0, 0, 0] }) {
  return (
    <group position={position}>
      {/* Thân xe */}
      <mesh position={[0, 0.55, 0]}>
        <boxGeometry args={[1.5, 0.5, 2.8]} />
        <meshBasicMaterial color={color} />
      </mesh>

      {/* Cabin */}
      <mesh position={[0, 0.95, -0.1]}>
        <boxGeometry args={[1.15, 0.45, 1.35]} />
        <meshBasicMaterial color="#18364d" />
      </mesh>

      {/* Bánh xe */}
      {[-0.8, 0.8].map(x =>
        [-0.9, 0.9].map(z => (
          <mesh
            key={`${x}-${z}`}
            position={[x, 0.3, z]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.28, 0.28, 0.16, 20]} />
            <meshBasicMaterial color="#101820" />
          </mesh>
        ))
      )}
    </group>
  )
}

function Road() {
  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.08, 0]}
      >
        <planeGeometry args={[12, 35]} />
        <meshBasicMaterial color="#172735" />
      </mesh>

      {/* Vạch phân làn */}
      {[-1.9, 1.9].map(x => (
        <mesh key={x} position={[x, -0.05, 0]}>
          <boxGeometry args={[0.05, 0.02, 35]} />
          <meshBasicMaterial color="#00d9ff" />
        </mesh>
      ))}

      {/* Vạch giữa đường */}
      {Array.from({ length: 14 }).map((_, i) => (
        <mesh
          key={i}
          position={[0, -0.05, -15 + i * 2.5]}
        >
          <boxGeometry args={[0.05, 0.02, 1.2]} />
          <meshBasicMaterial color="#dce5eb" />
        </mesh>
      ))}
    </group>
  )
}

function Scene({ running, onStatus }) {
  const leftCar = useRef()
  const rightCar = useRef()
  const timeRef = useRef(0)
  const statusRef = useRef('')

  useFrame((_, delta) => {
    if (!leftCar.current || !rightCar.current) return

    if (!running) {
      timeRef.current = 0

      leftCar.current.position.z = -10
      rightCar.current.position.z = 10

      if (statusRef.current !== 'CHỜ KÍCH HOẠT') {
        statusRef.current = 'CHỜ KÍCH HOẠT'
        onStatus('CHỜ KÍCH HOẠT')
      }
      return
    }

    timeRef.current += Math.min(delta, 0.033)

    const phase = timeRef.current % 20

    // Xe bên trái tiến vào và rời vùng điểm mù
    let leftZ = -10

    if (phase >= 2 && phase < 8) {
      leftZ = THREE.MathUtils.lerp(
        -10,
        2,
        (phase - 2) / 6
      )
    } else if (phase >= 8 && phase < 11) {
      leftZ = 2
    } else if (phase >= 11 && phase < 16) {
      leftZ = THREE.MathUtils.lerp(
        2,
        10,
        (phase - 11) / 5
      )
    }

    // Xe bên phải xuất hiện ở giai đoạn sau
    let rightZ = 10

    if (phase >= 12 && phase < 17) {
      rightZ = THREE.MathUtils.lerp(
        10,
        2,
        (phase - 12) / 5
      )
    } else if (phase >= 17) {
      rightZ = 2
    }

    leftCar.current.position.z = THREE.MathUtils.damp(
      leftCar.current.position.z,
      leftZ,
      3,
      delta
    )

    rightCar.current.position.z = THREE.MathUtils.damp(
      rightCar.current.position.z,
      rightZ,
      3,
      delta
    )

    const leftDetected = Math.abs(leftCar.current.position.z - 2) < 2.8
    const rightDetected = Math.abs(rightCar.current.position.z - 2) < 2.8

    let nextStatus = 'KHÔNG CÓ XE TRONG ĐIỂM MÙ'

    if (leftDetected && rightDetected) {
      nextStatus = 'CẢNH BÁO HAI BÊN'
    } else if (leftDetected) {
      nextStatus = 'CẢNH BÁO BÊN TRÁI'
    } else if (rightDetected) {
      nextStatus = 'CẢNH BÁO BÊN PHẢI'
    }

    if (statusRef.current !== nextStatus) {
      statusRef.current = nextStatus
      onStatus(nextStatus)
    }
  })

  const leftDetected = false
  const rightDetected = false

  return (
    <>
      <color attach="background" args={['#071522']} />
      <fog attach="fog" args={['#071522', 18, 35]} />

      <ambientLight intensity={1.5} />
      <directionalLight position={[5, 8, 5]} intensity={2} />

      <Road />

      {/* Xe của bạn */}
      <Car position={[0, 0, 2]} color="#00bfff" />

      {/* Vùng điểm mù bên trái */}
      <mesh position={[-2.65, 0.08, 2]}>
        <boxGeometry args={[1.3, 0.025, 5]} />
        <meshBasicMaterial
          color="#00d9ff"
          transparent
          opacity={0.16}
        />
      </mesh>

      {/* Vùng điểm mù bên phải */}
      <mesh position={[2.65, 0.08, 2]}>
        <boxGeometry args={[1.3, 0.025, 5]} />
        <meshBasicMaterial
          color="#00d9ff"
          transparent
          opacity={0.16}
        />
      </mesh>

      {/* Xe bên trái */}
      <group ref={leftCar} position={[-2.7, 0, -10]}>
        <Car color="#ff9d36" />
      </group>

      {/* Xe bên phải */}
      <group ref={rightCar} position={[2.7, 0, 10]}>
        <Car color="#ff9d36" />
      </group>
    </>
  )
}

export default function BSMSimulation3D({ running = false }) {
  const [status, setStatus] = useState('CHỜ KÍCH HOẠT')

  useEffect(() => {
    if (!running) setStatus('CHỜ KÍCH HOẠT')
  }, [running])

  const warning = status.includes('CẢNH BÁO')

const leftWarning =
  status.includes('BÊN TRÁI') ||
  status.includes('HAI BÊN')

const rightWarning =
  status.includes('BÊN PHẢI') ||
  status.includes('HAI BÊN')

  return (
    <div style={{
      width: '100%',
      height: 560,
      position: 'relative',
      overflow: 'hidden',
      borderRadius: 12,
      background: '#071827'
    }}>
      <Canvas camera={{ position: [0, 7, 11], fov: 43 }}>
        <Scene running={running} onStatus={setStatus} />
      </Canvas>

      {/* Bảng điều khiển */}
      <div style={{
        position: 'absolute',
        top: 18,
        right: 18,
        width: 230,
        padding: 15,
        borderRadius: 10,
        background: 'rgba(4, 20, 35, 0.94)',
        border: '1px solid #087d9c',
        color: '#d8f6ff',
        fontSize: 12
      }}>
        <strong style={{
          color: '#00d9ff',
          fontSize: 13
        }}>
          BSM SYSTEM MONITOR
        </strong>

        <p>HỆ THỐNG: CẢNH BÁO ĐIỂM MÙ</p>

        <div style={{
          marginTop: 15,
          padding: 12,
          borderRadius: 7,
          background: '#102b40'
        }}>
          <div style={{
            color: '#91afc2',
            marginBottom: 8
          }}>
            TRẠNG THÁI
          </div>

          <strong style={{
            color: warning ? '#ffae42' : '#00d9ff'
          }}>
            ● {status}
          </strong>
        </div>

        <p style={{ color: '#91afc2', fontSize: 10 }}>
  RADAR TRÁI: {leftWarning ? '⚠ CẢNH BÁO' : 'ĐANG GIÁM SÁT'}
</p>

<p style={{ color: '#91afc2', fontSize: 10 }}>
  RADAR PHẢI: {rightWarning ? '⚠ CẢNH BÁO' : 'ĐANG GIÁM SÁT'}
</p>
      </div>

      {!running && (
        <div style={{
          position: 'absolute',
          bottom: 15,
          left: 15,
          padding: '8px 12px',
          borderRadius: 6,
          background: '#071827dd',
          color: '#9ab6c9',
          fontSize: 11
        }}>
          NHẤN BẮT ĐẦU ĐỂ KÍCH HOẠT BSM
        </div>
      )}
    </div>
  )
}
