
import { useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { MathUtils, MeshStandardMaterial } from 'three'

function DriverScene({ stepIndex }) {
    const { camera } = useThree()
  const cameraRef = useRef()
  const redCarRef = useRef()
  const roadLinesRef = useRef()
  const motionRef = useRef({
    step: stepIndex,
    elapsed: 0
  })

  const { scene } = useGLTF('/models/car.glb')

  const redModel = useMemo(() => {
    const model = scene.clone(true)

    model.traverse((obj) => {
      if (obj.isMesh) {
        obj.material = new MeshStandardMaterial({
          color: '#ff2222',
          roughness: 0.65
        })
      }
    })

    return model
  }, [scene])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)

    if (motionRef.current.step !== stepIndex) {
      motionRef.current.step = stepIndex
      motionRef.current.elapsed = 0
    }

    motionRef.current.elapsed += dt

    // ĐƯỜNG CHẠY ĐỒNG BỘ VỚI MÔ PHỎNG CHÍNH
    if (roadLinesRef.current) {
      const roadSpeed = stepIndex === 2 ? 0 : 3

      roadLinesRef.current.children.forEach((line) => {
        line.position.z += roadSpeed * dt

        if (line.position.z > 5) {
          line.position.z -= 35
        }
      })
    }

    if (!cameraRef.current) return

    // GÓC NHÌN ĐÁNH LÁI
    // Góc nhìn đi theo chuyển động đánh lái của xe đen
// Camera đi theo xe đen khi đánh lái
const targetCameraX =
  stepIndex === 2 || stepIndex === 3 ? -1.1 :
  stepIndex === 4 ? 0 : 0

camera.position.x = MathUtils.damp(
  camera.position.x,
  targetCameraX,
  1.5,
  dt
)

    // XE ĐỎ TIẾN LẠI GẦN
    if (redCarRef.current) {
        
      redCarRef.current.visible = stepIndex >= 0

      if (stepIndex === 0) {
        redCarRef.current.position.z = -26
      }

      if (stepIndex === 1) {
        const progress = Math.min(
          motionRef.current.elapsed / 3,
          1
        )

        const smoothProgress =
          progress * progress * (3 - 2 * progress)

        redCarRef.current.position.z =
  -26 + smoothProgress * 22
      }

      if (stepIndex === 2) {
        redCarRef.current.position.z = -4
      }

      if (stepIndex >= 3) {
        redCarRef.current.position.z += 3 * dt
      }
    }
  })

  return (
    <>
      <group ref={cameraRef}>
        {/* MẶT ĐƯỜNG */}
        <mesh position={[0, -0.15, -12]}>
          <boxGeometry args={[12, 0.2, 35]} />
          <meshStandardMaterial color="#303b45" />
        </mesh>

        {/* VẠCH ĐƯỜNG CHUYỂN ĐỘNG */}
        <group ref={roadLinesRef}>
          {[-2, 2].map((x) =>
            Array.from({ length: 10 }, (_, i) => (
              <mesh
                key={`${x}-${i}`}
                position={[x, -0.03, -28 + i * 3.5]}
              >
                <boxGeometry args={[0.07, 0.02, 1.5]} />
                <meshBasicMaterial color="white" />
              </mesh>
            ))
          )}
        </group>

        {/* XE ĐỎ */}
        <group
  ref={redCarRef}
  position={[0, 0, -26]}
  rotation={[0, 0, 0]}
>
          <primitive object={redModel} scale={1.1} />
        </group>

        {/* TÁP-LÔ */}
        <mesh position={[0, -1.1, -1.3]}>
          <boxGeometry args={[4.5, 0.7, 1]} />
          <meshStandardMaterial color="#151b20" />
        </mesh>

        {/* VÔ LĂNG */}
        <mesh position={[0, -0.65, -1.8]}>
          <torusGeometry args={[0.55, 0.07, 12, 32]} />
          <meshStandardMaterial color="#101010" />
        </mesh>

        {/* TRỤ VÔ LĂNG */}
        <mesh position={[0, -0.95, -1.8]}>
          <cylinderGeometry args={[0.09, 0.09, 0.45, 16]} />
          <meshStandardMaterial color="#555555" />
        </mesh>
      </group>

      <ambientLight intensity={1.5} />
      <directionalLight position={[3, 5, 4]} intensity={2} />
    </>
  )
}

export default function DriverView({ stepIndex }) {
  return (
    <Canvas
      style={{
        width: '100%',
        height: '100%',
        display: 'block'
      }}
      camera={{
        position: [0, 0.8, 3],
        fov: 65
      }}
    >
      <DriverScene stepIndex={stepIndex} />
    </Canvas>
  )
}
