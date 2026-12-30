import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

// MÔI TRƯỜNG ĐƯỜNG CAO TỐC CHẠY LÙI
export default function HighwayEnvironment({
  speed = 12,
  direction = 'z',
}) {
  const markingsRef = useRef()
  const roadsideRef = useRef()
  const currentSpeedRef = useRef(speed)

  useFrame((_, delta) => {
    currentSpeedRef.current +=
  (speed - currentSpeedRef.current) * Math.min(delta * 2.5, 1)

const movement =
  -currentSpeedRef.current * Math.min(delta, 0.05)

    if (markingsRef.current) {
  markingsRef.current.children.forEach((line) => {
    line.position.z += movement

    if (line.position.z < -24) {
      line.position.z += 36
    }
  })
}

    if (roadsideRef.current) {
      roadsideRef.current.children.forEach((item) => {
        item.position.z += movement

       if (item.position.z < -24) {
  item.position.z += 40
}
      })
    }
  })

  return (
    <group rotation={direction === 'x' ? [0, Math.PI / 2, 0] : [0, 0, 0]}>
      {/* MẶT ĐƯỜNG */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.15, -5]}
      >
        <planeGeometry args={[12, 50]} />
        <meshStandardMaterial
          color="#26313d"
          roughness={0.95}
        />
      </mesh>

      {/* LỀ ĐƯỜNG */}
      {[-6.1, 6.1].map((x) => (
        <mesh key={x} position={[x, -0.05, -5]}>
          <boxGeometry args={[0.25, 0.18, 50]} />
          <meshStandardMaterial color="#697783" />
        </mesh>
      ))}

      {/* VẠCH KẺ LÀN */}
      <group ref={markingsRef}>
        {[-2, 2].map((x) =>
          Array.from({ length: 12 }).map((_, i) => (
            <mesh
              key={`${x}-${i}`}
              position={[x, -0.125, -22 + i * 3]}
            >
              <boxGeometry args={[0.09, 0.025, 1.5]} />
              <meshBasicMaterial color="white" />
            </mesh>
          ))
        )}
      </group>

      {/* CẢNH VẬT HAI BÊN ĐƯỜNG */}
      <group ref={roadsideRef}>
        {Array.from({ length: 10 }).map((_, i) =>
          [-1, 1].map((side) => (
            <group
              key={`${side}-${i}`}
              position={[side * 7, 0, -20 + i * 4]}
            >
              <mesh position={[0, 0.65, 0]}>
                <boxGeometry args={[0.12, 1.3, 0.12]} />
                <meshStandardMaterial color="#9aa8b2" />
              </mesh>

              <mesh position={[side * 1.2, 1.1, 0]}>
                <coneGeometry args={[0.75, 2.3, 8]} />
                <meshStandardMaterial color="#26764b" />
              </mesh>

              <mesh position={[side * 1.2, 0.25, 0]}>
                <cylinderGeometry args={[0.12, 0.16, 0.5, 8]} />
                <meshStandardMaterial color="#76513a" />
              </mesh>
            </group>
          ))
        )}
      </group>

      <ambientLight intensity={0.45} />
    </group>
  )
}