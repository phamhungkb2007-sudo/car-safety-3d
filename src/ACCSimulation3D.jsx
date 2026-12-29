
import { useRef, useState, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'

function CarModel({ position, color = '#00c8ff' }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.55, 0]}>
  <boxGeometry args={[1.7, 0.55, 3.2]} />
  <meshBasicMaterial
    color={color}
    toneMapped={false}
  />
</mesh>

      <mesh position={[0, 1, -0.15]}>
        <boxGeometry args={[1.35, 0.55, 1.55]} />
        <meshStandardMaterial
          color="#18364d"
          metalness={0.5}
          roughness={0.2}
        />
      </mesh>

      {[-0.9, 0.9].map(x =>
        [-1, 1].map(z => (
          <mesh
            key={`${x}-${z}`}
            position={[x, 0.35, z]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.35, 0.35, 0.2, 24]} />
            <meshStandardMaterial color="#111820" />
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
        position={[0, -0.05, -5]}
      >
        <planeGeometry args={[12, 40]} />
        <meshStandardMaterial color="#172735" />
      </mesh>

      {Array.from({ length: 12 }).map((_, i) => (
        <mesh key={i} position={[0, 0, 12 - i * 3.5]}>
          <boxGeometry args={[0.12, 0.015, 1.7]} />
          <meshStandardMaterial color="#d9e9f2" />
        </mesh>
      ))}

      {[-4, 4].map(x => (
        <mesh key={x} position={[x, 0, -5]}>
          <boxGeometry args={[0.08, 0.02, 40]} />
          <meshStandardMaterial color="#00bcd4" />
        </mesh>
      ))}
    </group>
  )
}

function Radar({ distance }) {
  return (
    <group position={[0, 1.1, 0]}>
      <mesh
        position={[0, 0, -distance / 2]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <coneGeometry args={[1.7, distance, 32, 1, true]} />
        <meshBasicMaterial
          color="#00d9ff"
          transparent
          opacity={0.13}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}

function Scene({ running, distance, status }) {
  const leadRef = useRef()
  const radarRef = useRef()

  useFrame((_, delta) => {
    if (leadRef.current) {
      const targetZ = 2 - distance * 0.3

      leadRef.current.position.z = THREE.MathUtils.damp(
        leadRef.current.position.z,
        targetZ,
        2,
        delta
      )
    }

    if (radarRef.current) {
      const pulse = 1 + Math.sin(Date.now() * 0.004) * 0.06
      radarRef.current.scale.x = pulse
    }
  })

  const radarColor =
    status === 'GIẢM TỐC' ? '#ffae42' : '#00d9ff'

  return (
    <>
      <color attach="background" args={['#071522']} />
      <fog attach="fog" args={['#071522', 16, 35]} />

      <ambientLight intensity={1.2} />
      <directionalLight position={[5, 10, 5]} intensity={2} />

      <Road />

      <CarModel position={[0, 0, 2]} color="#00bfff" />

      <group ref={leadRef} position={[0, 0, -7]}>
        <CarModel color="#ff9d36" />
      </group>

      <group ref={radarRef}>
        <Radar distance={distance * 0.3} />
      </group>

      <Html position={[0, 2.2, -7]} center>
        <div style={{
          color: '#ffb45c',
          background: '#101f2ddd',
          padding: '5px 10px',
          borderRadius: 6,
          fontSize: 11,
          whiteSpace: 'nowrap',
          border: '1px solid #ff9d36'
        }}>
          XE PHÍA TRƯỚC
        </div>
      </Html>

      <Html position={[0, 2, 2]} center>
        <div style={{
          color: '#00d9ff',
          background: '#101f2ddd',
          padding: '5px 10px',
          borderRadius: 6,
          fontSize: 11,
          whiteSpace: 'nowrap'
        }}>
          XE CỦA BẠN
        </div>
      </Html>

      <mesh position={[0, 1.1, 0]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshBasicMaterial color={radarColor} />
      </mesh>
    </>
  )
}

const panelStyle = {
  background: 'rgba(7, 24, 39, 0.94)',
  border: '1px solid rgba(0, 205, 255, 0.35)',
  borderRadius: 10,
  padding: 12,
  color: '#eaf7ff',
  fontFamily: 'Arial, sans-serif',
  boxSizing: 'border-box'
}

function Stat({ label, value, unit }) {
  return (
    <div style={{
      background: '#102b40',
      borderRadius: 7,
      padding: '9px 10px',
      minWidth: 0
    }}>
      <div style={{
        fontSize: 10,
        color: '#91afc2',
        marginBottom: 5
      }}>
        {label}
      </div>

      <div style={{
        fontSize: 21,
        fontWeight: 'bold',
        color: '#00d9ff'
      }}>
        {value}
        <span style={{
          fontSize: 11,
          marginLeft: 4,
          color: '#91afc2'
        }}>
          {unit}
        </span>
      </div>
    </div>
  )
}

export default function ACCSimulation3D({ running = false }) {
  const [distance, setDistance] = useState(28)
  const [speed, setSpeed] = useState(80)
  const [leadSpeed, setLeadSpeed] = useState(80)
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    if (!running) return

    const timer = setInterval(() => {
      setElapsed(prev => prev + 0.1)
    }, 100)

    return () => clearInterval(timer)
  }, [running])

  useEffect(() => {
    if (!running) return

    // Mô phỏng xe phía trước thay đổi tốc độ
    const phase = elapsed % 24

    let targetLeadSpeed = 80

    if (phase >= 5 && phase < 12) {
      targetLeadSpeed = 45
    } else if (phase >= 12 && phase < 19) {
      targetLeadSpeed = 65
    }

    setLeadSpeed(targetLeadSpeed)

    setSpeed(prev => {
      const difference = targetLeadSpeed - prev
      return Math.round(prev + difference * 0.08)
    })

    setDistance(prev => {
      let next = prev + (speed - targetLeadSpeed) * 0.025

      if (next > 35) next = 35
      if (next < 12) next = 12

      return Math.round(next * 10) / 10
    })
  }, [elapsed])

  const status = !running
    ? 'CHỜ KÍCH HOẠT'
    : distance < 17
      ? 'GIẢM TỐC'
      : speed < 80
        ? 'ĐIỀU CHỈNH TỐC ĐỘ'
        : 'DUY TRÌ TỐC ĐỘ'

  const statusColor =
    status === 'GIẢM TỐC'
      ? '#ffae42'
      : status === 'CHỜ KÍCH HOẠT'
        ? '#91afc2'
        : '#00d9a6'

  return (
    <div style={{
      width: '100%',
      height: 560,
      position: 'relative',
      overflow: 'hidden'
    }}>
      <Canvas camera={{
        position: [0, 6, 11],
        fov: 45
      }}>
        <Scene
          running={running}
          distance={distance}
          status={status}
        />
      </Canvas>

      {/* BẢNG THÔNG SỐ ACC */}
      <div style={{
        ...panelStyle,
        position: 'absolute',
        top: 15,
        right: 15,
        width: 225,
        zIndex: 10
      }}>
        <div style={{
          fontSize: 13,
          fontWeight: 'bold',
          color: '#00d9ff',
          marginBottom: 12
        }}>
          ACC SYSTEM MONITOR
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 8
        }}>
          <Stat label="TỐC ĐỘ XE" value={speed} unit="km/h" />
          <Stat label="TỐC ĐỘ ĐẶT" value="80" unit="km/h" />
          <Stat label="KHOẢNG CÁCH" value={distance.toFixed(1)} unit="m" />
          <Stat label="XE PHÍA TRƯỚC" value={leadSpeed} unit="km/h" />
        </div>

        <div style={{
          marginTop: 12,
          padding: 9,
          borderRadius: 7,
          background: '#102b40'
        }}>
          <div style={{
            color: '#91afc2',
            fontSize: 10,
            marginBottom: 5
          }}>
            TRẠNG THÁI HỆ THỐNG
          </div>

          <div style={{
            color: statusColor,
            fontSize: 12,
            fontWeight: 'bold'
          }}>
            ● {status}
          </div>
        </div>

        <div style={{
          marginTop: 9,
          color: '#91afc2',
          fontSize: 10
        }}>
          RADAR: {running ? 'ĐANG QUÉT' : 'CHƯA KÍCH HOẠT'}
        </div>
      </div>

      {!running && (
        <div style={{
          position: 'absolute',
          bottom: 15,
          left: 15,
          background: '#071827dd',
          color: '#9ab6c9',
          padding: '8px 12px',
          borderRadius: 6,
          fontSize: 11
        }}>
          NHẤN BẮT ĐẦU MÔ PHỎNG ĐỂ KÍCH HOẠT ACC
        </div>
      )}
    </div>
  )
}
