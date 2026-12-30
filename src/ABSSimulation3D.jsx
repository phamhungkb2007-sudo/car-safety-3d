import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Html, useGLTF } from '@react-three/drei'
import { MathUtils } from 'three'
import HighwayEnvironment from './HighwayEnvironment'

function MovingCar({ stepIndex }) {
  const carRef = useRef()
  const { scene } = useGLTF('/models/car.glb')
  const model = useMemo(() => scene.clone(true), [scene])
  const targets = [-2.2, -1.6, -1.0, -0.35, 0.05]

  useFrame((state, delta) => {
    if (!carRef.current) return
    const index = Math.max(0, Math.min(stepIndex, 4))
    const target = stepIndex < 0 ? -2.2 : targets[index]
    carRef.current.position.x = MathUtils.damp(
      carRef.current.position.x, target, stepIndex >= 3 ? 1.0 : 1.8,
      Math.min(delta, 0.05)
    )
  })

  return (
    <group ref={carRef} position={[-2.2, 0, 0]}>
      <primitive object={model} scale={1.12} rotation={[0, Math.PI / 2, 0]} />
    </group>
  )
}

function Road() {
  return (
    <HighwayEnvironment
      direction="x"
      speed={12}
    />
  )
}


function WheelIndicators({ stepIndex }) {
  const wheelRefs = useRef([])

  useFrame((state, delta) => {
    wheelRefs.current.forEach((wheel, i) => {
      if (!wheel) return

      const material = wheel.material
      const time = state.clock.elapsedTime

      // Trạng thái bánh xe
      if (stepIndex === 2) {
        // Phát hiện nguy cơ khóa bánh
        material.color.set('#ff3434')
        material.opacity = 0.45 + Math.abs(Math.sin(time * 10 + i)) * 0.55
      } else if (stepIndex === 3) {
        // ABS nhấp nhả áp suất phanh
        material.color.set('#ffb52e')
        material.opacity = 0.3 + Math.abs(Math.sin(time * 16 + i)) * 0.7
      } else if (stepIndex === 4) {
        // Bánh xe tiếp tục quay ổn định
        material.color.set('#35e6a0')
        material.opacity = 1
      } else if (stepIndex >= 1) {
        material.color.set('#39d8ff')
        material.opacity = 0.8
      } else {
        material.color.set('#8da9bd')
        material.opacity = 0.35
      }

      // Hiệu ứng quay bánh xe
      const rotationSpeed =
        stepIndex === 3 ? 9 :
        stepIndex === 4 ? 3 :
        stepIndex === 2 ? 1.5 : 4

      wheel.rotation.z += delta * rotationSpeed
    })
  })

  return (
    <group position={[0, -0.025, 0]}>
      {[
        [-1.0, -0.03, -0.78],
        [-1.0, -0.03, 0.78],
        [1.0, -0.03, -0.78],
        [1.0, -0.03, 0.78]
      ].map((position, i) => (
        <group key={i} position={position}>
          {/* Vòng bánh xe */}
          <mesh
            ref={(el) => {
              wheelRefs.current[i] = el
            }}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <torusGeometry args={[0.22, 0.045, 12, 40]} />
            <meshBasicMaterial
              color="#8da9bd"
              transparent
              opacity={0.5}
            />
          </mesh>

          {/* Tâm bánh xe */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.11, 24]} />
            <meshBasicMaterial
              color={stepIndex === 4 ? '#35e6a0' : '#d5e8f5'}
            />
          </mesh>
        </group>
      ))}
    </group>
  )
}



function SensorEffect({ stepIndex }) {
  const signalRefs = useRef([])

  const wheelPositions = [
    [-1.0, 0.12, -0.78],
    [-1.0, 0.12, 0.78],
    [1.0, 0.12, -0.78],
    [1.0, 0.12, 0.78],
  ]

  useFrame((state) => {
    signalRefs.current.forEach((signal, i) => {
      if (!signal) return

      const time = (state.clock.elapsedTime * 1.5 + i * 0.25) % 1
      const target = wheelPositions[i]

      // Tín hiệu chạy từ ECU đến từng bánh xe
      signal.position.set(
  0.3 + (target[0] - 0.3) * time,
  0.65 + (target[1] - 0.65) * time,
  1.25 + (target[2] - 1.25) * time
)

      signal.visible = stepIndex >= 2 && stepIndex <= 3
    })
  })

  const status =
    stepIndex === 3
      ? 'RELEASE  •  HOLD  •  APPLY'
      : stepIndex === 4
        ? 'ABS CONTROL: STABLE'
        : 'ECU: MONITORING WHEEL SPEED'

  const color =
    stepIndex === 3 ? '#ffb547' :
    stepIndex === 4 ? '#48e0a4' : '#39d8ff'

  return (
    <group>
      {/* CẢM BIẾN TỐC ĐỘ BÁNH XE */}
      {stepIndex >= 1 && stepIndex < 4 && (
        <>
          <mesh
            position={[-1.15, 0.12, 0]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <torusGeometry args={[1.15, 0.025, 8, 48]} />
            <meshBasicMaterial color="#39d8ff" />
          </mesh>

          <Html position={[-1.15, 1.25, 0]} center distanceFactor={8}>
            <div style={tagStyle('#39d8ff')}>
              WHEEL SPEED SENSORS
            </div>
          </Html>
        </>
      )}

      {/* BỘ ĐIỀU KHIỂN ECU */}
      {stepIndex >= 2 && (
        <>
          <mesh position={[0.3, 0.65, 1.25]}>
            <boxGeometry args={[0.38, 0.28, 0.5]} />
            <meshStandardMaterial
              color="#123c58"
              emissive="#087db5"
              emissiveIntensity={1.5}
            />
          </mesh>

<Html position={[0.3, 1.2, 1.25]} center distanceFactor={8}>
              <div style={tagStyle('#39d8ff')}>ABS ECU</div>
          </Html>
        </>
      )}

      {/* TÍN HIỆU ĐIỀU KHIỂN ĐẾN 4 BÁNH */}
      {stepIndex >= 2 && stepIndex <= 3 &&
        wheelPositions.map((position, i) => (
          <mesh
            key={i}
            ref={(el) => {
              signalRefs.current[i] = el
            }}
          >
            <sphereGeometry args={[0.075, 12, 12]} />
            <meshBasicMaterial
              color={stepIndex === 3 ? '#ffb52e' : '#39d8ff'}
            />
          </mesh>
        ))}

      {/* TRẠNG THÁI ĐIỀU ÁP */}
      {stepIndex >= 2 && (
        <Html position={[0, 3.2, 0]} center distanceFactor={8}>
          <div style={tagStyle(color)}>
            {status}
          </div>
        </Html>
      )}

      {stepIndex === 4 && (
        <Html position={[0.4, 1.15, 0]} center distanceFactor={8}>
          <div style={tagStyle('#48e0a4')}>
            ✓ WHEELS KEEP ROTATING
          </div>
        </Html>
      )}
    </group>
  )
}

function BrakePulse({ stepIndex }) {
  const light = useRef()
  useFrame((state) => {
    if (light.current) {
      light.current.intensity = stepIndex === 3
        ? 1.2 + Math.abs(Math.sin(state.clock.elapsedTime * 12)) * 2.2
        : stepIndex === 4 ? 0.5 : 0.15
    }
  })
  return (
    <pointLight ref={light} position={[-1.7, 0.5, 0]} color="#ff493f" distance={4} />
  )
}

function Labels({ stepIndex }) {
  const messages = [
    'BRAKING STARTED',
    'MONITORING WHEEL SPEED',
    'ANTI-LOCK CONTROL DECISION',
    'BRAKE PRESSURE MODULATION',
    'STABLE WHEEL ROTATION'
  ]
  if (stepIndex < 0) return null
  const color = stepIndex === 4 ? '#48e0a4' : stepIndex >= 2 ? '#ffb547' : '#39d8ff'
  return (
    <Html position={[0, 2.0, 0]} center distanceFactor={9}>
      <div style={tagStyle(color)}>{messages[stepIndex]}</div>
    </Html>
  )
}


function ABSDataPanel({ stepIndex }) {
  const wheelData = [
    { name: 'TRƯỚC TRÁI', speed: [80, 65, 42, 48, 55], pressure: [0, 65, 35, 20, 70] },
    { name: 'TRƯỚC PHẢI', speed: [80, 62, 40, 47, 55], pressure: [0, 65, 32, 18, 70] },
    { name: 'SAU TRÁI', speed: [80, 72, 58, 61, 65], pressure: [0, 55, 45, 30, 65] },
    { name: 'SAU PHẢI', speed: [80, 70, 56, 60, 65], pressure: [0, 55, 42, 28, 65] },
  ]

  const index = Math.max(0, Math.min(stepIndex, 4))

  return (
    <div style={{
      position: 'absolute',
      top: '12px',
      right: '12px',
      width: '190px',
      padding: '9px',
      borderRadius: '8px',
      background: 'rgba(3, 15, 28, 0.96)',
      border: '1px solid #39d8ff',
      color: 'white',
      fontSize: '9px',
      fontFamily: 'Arial',
      pointerEvents: 'none',
      zIndex: 20,
      boxSizing: 'border-box',
    }}>
      <div style={{
        color: '#39d8ff',
        fontWeight: 900,
        fontSize: '10px',
        marginBottom: '7px',
      }}>
        ABS LIVE MONITOR
      </div>

      {wheelData.map((wheel) => (
        <div key={wheel.name} style={{
          marginBottom: '5px',
          borderBottom: '1px solid #294154',
          paddingBottom: '4px',
        }}>
          <div style={{ fontWeight: 'bold', marginBottom: '3px' }}>
            {wheel.name}
          </div>
          <div>
            Tốc độ: {stepIndex < 0 ? '--' : wheel.speed[index]} km/h
          </div>
          <div style={{
            height: '4px',
            background: '#263746',
            borderRadius: '4px',
            marginTop: '4px',
          }}>
            <div style={{
              width: `${stepIndex < 0 ? 0 : wheel.pressure[index]}%`,
              height: '100%',
              background: stepIndex === 3 ? '#ffb547' : '#39d8ff',
              borderRadius: '4px',
            }} />
          </div>
          <div style={{ color: '#a9c5d8', marginTop: '3px' }}>
            Áp suất phanh: {stepIndex < 0 ? '--' : wheel.pressure[index]}%
          </div>
        </div>
      ))}
    </div>
  )
}


const tagStyle = (color) => ({
  color,
  background: 'rgba(7, 17, 29, 0.92)',
  border: `1px solid ${color}`,
  borderRadius: 5,
  padding: '4px 7px',
  fontSize: 9,
  fontWeight: 800,
  letterSpacing: '0.03em',
  whiteSpace: 'nowrap',
  boxShadow: `0 0 9px ${color}44`,
  transform: 'scale(0.85)',
  transformOrigin: 'center',
})

export default function ABSSimulation3D({ stepIndex = -1 }) {
  return (
    <div style={{ width: '100%', height: 560, minHeight: 420, position: 'relative' }}>
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 3.1, 7.1], fov: 37 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={1.35} />
        <directionalLight position={[4, 7, 5]} intensity={2.2} />
        <pointLight position={[-4, 3, -3]} intensity={1.1} color="#54bfff" />
        <Road />
        <MovingCar stepIndex={stepIndex} />
        <WheelIndicators stepIndex={stepIndex} />
        <SensorEffect stepIndex={stepIndex} />
        <BrakePulse stepIndex={stepIndex} />
        <Labels stepIndex={stepIndex} />
            </Canvas>

      <ABSDataPanel stepIndex={stepIndex} />
    </div>
  )
}

useGLTF.preload('/models/car.glb')
