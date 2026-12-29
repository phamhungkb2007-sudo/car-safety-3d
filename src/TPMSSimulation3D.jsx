
import { useState, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'

const normalPressure = {
  frontLeft: 2.4,
  frontRight: 2.4,
  rearLeft: 2.4,
  rearRight: 2.4
}

const wheelData = [
  { key: 'frontLeft', label: 'TRƯỚC TRÁI' },
  { key: 'frontRight', label: 'TRƯỚC PHẢI' },
  { key: 'rearLeft', label: 'SAU TRÁI' },
  { key: 'rearRight', label: 'SAU PHẢI' }
]

function Wheel({ position, warning }) {
  return (
    <group position={position} rotation={[0, 0, Math.PI / 2]}>
      <mesh>
        <cylinderGeometry args={[0.43, 0.43, 0.28, 40]} />
        <meshStandardMaterial color="#10151b" roughness={0.95} />
      </mesh>

      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.27, 0.27, 0.035, 32]} />
        <meshStandardMaterial
          color="#aebbc5"
          metalness={0.85}
          roughness={0.25}
        />
      </mesh>

      <mesh position={[0, 0.175, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.045, 24]} />
        <meshStandardMaterial color="#263d50" metalness={0.8} />
      </mesh>

      {Array.from({ length: 10 }).map((_, i) => (
        <mesh
          key={i}
          position={[
            Math.cos(i * Math.PI / 5) * 0.17,
            0.17,
            Math.sin(i * Math.PI / 5) * 0.17
          ]}
        >
          <boxGeometry args={[0.035, 0.025, 0.18]} />
          <meshStandardMaterial color="#d5e0e8" metalness={0.8} />
        </mesh>
      ))}

      {warning && (
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.015, 24]} />
          <meshBasicMaterial color="#ff9d36" />
        </mesh>
      )}
    </group>
  )
}

function CarModel({ pressures }) {
  const wheelPositions = [
    { key: 'frontLeft', position: [-1.05, 0.48, 1.2] },
    { key: 'frontRight', position: [1.05, 0.48, 1.2] },
    { key: 'rearLeft', position: [-1.05, 0.48, -1.2] },
    { key: 'rearRight', position: [1.05, 0.48, -1.2] }
  ]

  return (
    <group scale={1.5}>
      <mesh position={[0, 0.65, 0]}>
        <boxGeometry args={[1.9, 0.42, 3.9]} />
        <meshStandardMaterial
          color="#00a9d6"
          metalness={0.65}
          roughness={0.28}
        />
      </mesh>

      <mesh position={[0, 0.88, 1.15]}>
        <boxGeometry args={[1.72, 0.12, 1.35]} />
        <meshStandardMaterial color="#00bfff" metalness={0.5} roughness={0.3} />
      </mesh>

      <mesh position={[0, 1.12, -0.25]}>
        <boxGeometry args={[1.48, 0.68, 1.95]} />
        <meshStandardMaterial
          color="#15354d"
          metalness={0.35}
          roughness={0.2}
        />
      </mesh>

      <mesh position={[0, 1.15, 0.77]} rotation={[-0.35, 0, 0]}>
        <boxGeometry args={[1.3, 0.52, 0.035]} />
        <meshBasicMaterial color="#7dd9ee" />
      </mesh>

      <mesh position={[0, 1.15, -1.25]} rotation={[0.35, 0, 0]}>
        <boxGeometry args={[1.3, 0.52, 0.035]} />
        <meshBasicMaterial color="#7dd9ee" />
      </mesh>

      {[-0.65, 0.65].map(x => (
        <mesh key={x} position={[x, 0.7, 1.98]}>
          <boxGeometry args={[0.38, 0.12, 0.04]} />
          <meshBasicMaterial color="#e8fbff" />
        </mesh>
      ))}

      {[-0.65, 0.65].map(x => (
        <mesh key={x} position={[x, 0.7, -1.98]}>
          <boxGeometry args={[0.32, 0.13, 0.04]} />
          <meshBasicMaterial color="#ff394d" />
        </mesh>
      ))}

      {wheelPositions.map(wheel => {
        const pressure = pressures[wheel.key]

        return (
          <Wheel
            key={wheel.key}
            position={wheel.position}
            warning={pressure < 2.2 || pressure > 2.8}
          />
        )
      })}
    </group>
  )
}

function PressureBar({ value, warning, height = 9 }) {
  return (
    <div
      style={{
        height,
        background: '#263c4b',
        borderRadius: 10,
        overflow: 'hidden'
      }}
    >
      <div
        style={{
          width: `${Math.max(0, Math.min(100, value / 4 * 100))}%`,
          height: '100%',
          borderRadius: 10,
          background: warning ? '#ff9d36' : '#00d9ff',
          transition: 'width 0.5s ease'
        }}
      />
    </div>
  )
}

export default function TPMSSimulation3D({ running = false }) {
  const [pressures, setPressures] = useState(normalPressure)
  const [selectedWheel, setSelectedWheel] = useState(null)
  const [leaking, setLeaking] = useState(false)

  useEffect(() => {
    if (!running) {
      setPressures(normalPressure)
      setLeaking(false)
      return
    }

    if (!leaking) return

    const timer = setInterval(() => {
      setPressures(prev => ({
        ...prev,
        frontRight: Math.max(1.4, prev.frontRight - 0.04)
      }))
    }, 1000)

    return () => clearInterval(timer)
  }, [running, leaking])

  const warningCount = Object.values(pressures).filter(
    value => value < 2.2 || value > 2.8
  ).length

  const selected = wheelData.find(
    wheel => wheel.key === selectedWheel
  )

  const selectedPressure = selectedWheel
    ? pressures[selectedWheel]
    : 0

  const selectedWarning =
    selectedPressure < 2.2 || selectedPressure > 2.8

  return (
    <div
      className="tpms-simulation"
      style={{
        width: '100%',
        minHeight: 560,
        position: 'relative',
        borderRadius: 12,
        background: '#071827',
        color: '#d8f6ff',
        padding: 18,
        boxSizing: 'border-box'
      }}
    >
      {/* TIÊU ĐỀ */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
          flexWrap: 'wrap',
          marginBottom: 10
        }}
      >
        <strong style={{ color: '#00d9ff' }}>
          TPMS SYSTEM MONITOR
        </strong>

        <span style={{ fontSize: 11, color: '#91afc2' }}>
          TIRE PRESSURE MONITORING
        </span>
      </div>

      {/* MÔ HÌNH XE 3D */}
      <div style={{ height: 300, width: '100%' }}>
        <Canvas
          camera={{
            position: [5, 6, 6],
            fov: 35,
            near: 0.1,
            far: 100
          }}
          gl={{ antialias: true }}
        >
          <ambientLight intensity={1.5} />
          <directionalLight position={[5, 8, 5]} intensity={2} />
          <CarModel pressures={pressures} />
        </Canvas>
      </div>

      {/* BỐN BẢNG ÁP SUẤT */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: 12,
          marginTop: 10
        }}
      >
        {wheelData.map(wheel => {
          const value = pressures[wheel.key]
          const warning = value < 2.2 || value > 2.8
          const active = selectedWheel === wheel.key

          return (
            <div
              key={wheel.key}
              onClick={() => setSelectedWheel(wheel.key)}
              style={{
                cursor: 'pointer',
                outline: active ? '2px solid #00d9ff' : 'none',
                background: '#102b40',
                border: `1px solid ${warning ? '#ff9d36' : '#087d9c'}`,
                borderRadius: 8,
                padding: 13
              }}
            >
              <div style={{ fontSize: 11, color: '#91afc2' }}>
                {wheel.label}
              </div>

              <strong
                style={{
                  display: 'block',
                  fontSize: 23,
                  marginTop: 5,
                  color: warning ? '#ffae42' : '#00d9ff'
                }}
              >
                {value.toFixed(2)} bar
              </strong>

              <div
                style={{
                  fontSize: 10,
                  marginTop: 5,
                  color: warning ? '#ffae42' : '#65dba5'
                }}
              >
                {warning ? '⚠ ÁP SUẤT BẤT THƯỜNG' : '● BÌNH THƯỜNG'}
              </div>

              <div style={{ marginTop: 12 }}>
                <PressureBar value={value} warning={warning} />
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 9,
                  color: '#91afc2',
                  marginTop: 4
                }}
              >
                <span>0 bar</span>
                <span>4 bar</span>
              </div>

              <div
                style={{
                  fontSize: 9,
                  color: '#00d9ff',
                  marginTop: 7
                }}
              >
                NHẤN ĐỂ XEM CHI TIẾT
              </div>
            </div>
          )
        })}
      </div>

      {/* BẢNG CHI TIẾT BÁNH XE */}
      {selected && (
        <div
          style={{
            marginTop: 15,
            padding: 16,
            borderRadius: 10,
            background: '#0c2539',
            border: '1px solid #00d9ff'
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10
            }}
          >
            <strong style={{ color: '#00d9ff' }}>
              CHI TIẾT LỐP: {selected.label}
            </strong>

            <button
              onClick={() => setSelectedWheel(null)}
              style={{
                background: '#193b50',
                color: 'white',
                border: 0,
                padding: '6px 12px',
                borderRadius: 5,
                cursor: 'pointer'
              }}
            >
              ĐÓNG
            </button>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-around',
              flexWrap: 'wrap',
              gap: 20,
              marginTop: 18
            }}
          >
            {/* HÌNH MINH HỌA LỐP */}
            <div
              style={{
                width: 120,
                height: 120,
                borderRadius: '50%',
                background: '#101820',
                border: '9px solid #aebbc5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: selectedWarning
                  ? '0 0 20px #ff9d36'
                  : '0 0 20px #00bfff'
              }}
            >
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: '50%',
                  background: '#263d50',
                  border: '6px solid #d5e0e8'
                }}
              />
            </div>

            {/* THÔNG SỐ ÁP SUẤT */}
            <div style={{ minWidth: 150, flex: 1 }}>
              <strong
                style={{
                  fontSize: 27,
                  color: selectedWarning ? '#ffae42' : '#00d9ff'
                }}
              >
                {selectedPressure.toFixed(2)} bar
              </strong>

              <p
                style={{
                  color: selectedWarning ? '#ffae42' : '#65dba5',
                  fontSize: 11
                }}
              >
                {selectedWarning
                  ? 'ÁP SUẤT BẤT THƯỜNG'
                  : 'ÁP SUẤT BÌNH THƯỜNG'}
              </p>

              <PressureBar
                value={selectedPressure}
                warning={selectedWarning}
                height={12}
              />

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  color: '#91afc2',
                  fontSize: 10,
                  marginTop: 5
                }}
              >
                <span>0 bar</span>
                <span>4 bar</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TỔNG TRẠNG THÁI */}
      <div
        style={{
          marginTop: 14,
          padding: 12,
          borderRadius: 8,
          background: '#102b40',
          fontSize: 12
        }}
      >
        <strong
          style={{
            color: warningCount > 0 ? '#ffae42' : '#65dba5'
          }}
        >
          {warningCount > 0
            ? `CẢNH BÁO: ${warningCount} LỐP BẤT THƯỜNG`
            : 'TẤT CẢ LỐP ĐANG ỔN ĐỊNH'}
        </strong>
      </div>

      {/* NÚT ĐIỀU KHIỂN */}
      <div
        style={{
          display: 'flex',
          gap: 10,
          marginTop: 14,
          flexWrap: 'wrap'
        }}
      >
        <button
          onClick={() => setLeaking(true)}
          disabled={!running || leaking}
          style={{
            padding: '10px 14px',
            background: '#ff9d36',
            color: '#071827',
            border: 0,
            borderRadius: 6,
            cursor: 'pointer',
            fontWeight: 'bold',
            opacity: !running || leaking ? 0.5 : 1
          }}
        >
          MÔ PHỎNG XÌ HƠI LỐP
        </button>

        <button
          onClick={() => {
            setPressures(normalPressure)
            setLeaking(false)
          }}
          style={{
            padding: '10px 14px',
            background: '#087d9c',
            color: 'white',
            border: 0,
            borderRadius: 6,
            cursor: 'pointer'
          }}
        >
          ĐẶT LẠI
        </button>
      </div>

      {!running && (
        <p style={{ color: '#91afc2', fontSize: 11 }}>
          NHẤN BẮT ĐẦU ĐỂ KÍCH HOẠT TPMS
        </p>
      )}
    </div>
  )
}
