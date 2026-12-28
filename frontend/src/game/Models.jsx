import { forwardRef, useRef } from 'react';
import { useFrame } from '@react-three/fiber';

export const FishPlayer = forwardRef(function FishPlayer(_, ref) {
  return (
    <group ref={ref}>
      <mesh position={[0, 0.7, 0]} scale={[0.7, 0.8, 1.3]}>
        <sphereGeometry args={[0.6, 24, 24]} />
        <meshStandardMaterial color="#22d3ee" emissive="#0891b2" emissiveIntensity={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.7, 0.95]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.4, 0.7, 4]} />
        <meshStandardMaterial color="#0e7490" emissive="#155e75" emissiveIntensity={0.5} />
      </mesh>
      {[-0.28, 0.28].map((x) => (
        <mesh key={x} position={[x, 0.9, -0.62]}>
          <sphereGeometry args={[0.09, 12, 12]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
      ))}
      <pointLight position={[0, 1, 0]} intensity={8} distance={6} color="#22d3ee" />
    </group>
  );
});

export function SharkFin({ x, z }) {
  return (
    <mesh position={[x, 0.8, z]}>
      <coneGeometry args={[0.75, 1.6, 4]} />
      <meshStandardMaterial color="#e11d48" emissive="#9f1239" emissiveIntensity={0.7} flatShading />
    </mesh>
  );
}

export function Pearl({ x, z }) {
  const spinner = useRef();
  useFrame((_, delta) => { spinner.current.rotation.y += delta * 3; });

  return (
    <group ref={spinner} position={[x, 1.1, z]}>
      <mesh scale={[1, 1, 0.35]}>
        <sphereGeometry args={[0.36, 20, 20]} />
        <meshStandardMaterial color="#fde68a" emissive="#f59e0b" emissiveIntensity={0.6} roughness={0.2} />
      </mesh>
    </group>
  );
}
