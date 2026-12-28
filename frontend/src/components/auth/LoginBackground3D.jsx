import { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { handleCanvasCreated } from '../../game/canvasUtils';

const DEEP_WATER = '#030712';
const FOG_COLOR = '#020617';

function AnimatedFish({
  speed = 1,
  radiusX = 4.5,
  radiusY = 2.2,
  radiusZ = 3.5,
  phase = 0,
  scale = 1,
  primaryColor = '#22d3ee',
  emissiveColor = '#0891b2',
  tailColor = '#0e7490',
  followMouse = false,
}) {
  const groupRef = useRef();
  const tailRef = useRef();
  const finLeftRef = useRef();
  const finRightRef = useRef();
  const prevPos = useRef(new THREE.Vector3());

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime() * speed + phase;

    let targetX = Math.cos(t * 0.6) * radiusX;
    let targetY = Math.sin(t * 1.2) * (radiusY * 0.5) + Math.cos(t * 0.3) * 0.6;
    let targetZ = Math.sin(t * 0.6) * radiusZ;

    if (followMouse) {
      targetX += state.pointer.x * 1.8;
      targetY += state.pointer.y * 1.2;
    }

    groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, targetX, delta * 3);
    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, delta * 3);
    groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, targetZ, delta * 3);

    const dx = groupRef.current.position.x - prevPos.current.x;
    const dy = groupRef.current.position.y - prevPos.current.y;
    const dz = groupRef.current.position.z - prevPos.current.z;

    if (Math.abs(dx) > 0.0001 || Math.abs(dz) > 0.0001) {
      const targetAngleY = Math.atan2(dx, dz) + Math.PI;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetAngleY, delta * 5);
      groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, -dx * 1.5, delta * 4);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, dy * 1.2, delta * 4);
    }

    prevPos.current.copy(groupRef.current.position);

    if (tailRef.current) {
      tailRef.current.rotation.y = Math.sin(t * 9) * 0.55;
    }

    const finFlutter = Math.sin(t * 8) * 0.3;
    if (finLeftRef.current) finLeftRef.current.rotation.z = -0.3 + finFlutter;
    if (finRightRef.current) finRightRef.current.rotation.z = 0.3 - finFlutter;
  });

  return (
    <group ref={groupRef} scale={scale}>
      <mesh scale={[0.6, 0.7, 1.2]}>
        <sphereGeometry args={[0.7, 24, 24]} />
        <meshStandardMaterial
          color={primaryColor}
          emissive={emissiveColor}
          emissiveIntensity={0.65}
          roughness={0.25}
          metalness={0.3}
        />
      </mesh>

      <group position={[0, 0, 0.75]}>
        <group ref={tailRef}>
          <mesh position={[0, 0.05, 0.35]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.42, 0.75, 4]} />
            <meshStandardMaterial color={tailColor} emissive={tailColor} emissiveIntensity={0.4} />
          </mesh>
        </group>
      </group>

      <mesh position={[0, 0.65, -0.05]} rotation={[-Math.PI / 6, 0, 0]}>
        <coneGeometry args={[0.18, 0.6, 4]} />
        <meshStandardMaterial color={tailColor} emissive={tailColor} emissiveIntensity={0.3} />
      </mesh>

      <mesh ref={finLeftRef} position={[-0.42, -0.05, -0.15]} rotation={[0.4, 0, -0.4]}>
        <boxGeometry args={[0.06, 0.28, 0.45]} />
        <meshStandardMaterial color={primaryColor} transparent opacity={0.8} />
      </mesh>
      <mesh ref={finRightRef} position={[0.42, -0.05, -0.15]} rotation={[0.4, 0, 0.4]}>
        <boxGeometry args={[0.06, 0.28, 0.45]} />
        <meshStandardMaterial color={primaryColor} transparent opacity={0.8} />
      </mesh>

      {[-0.28, 0.28].map((x) => (
        <group key={x} position={[x, 0.15, -0.65]}>
          <mesh>
            <sphereGeometry args={[0.11, 14, 14]} />
            <meshStandardMaterial color="#0f172a" roughness={0.1} />
          </mesh>
          <mesh position={[x > 0 ? 0.04 : -0.04, 0.03, -0.07]}>
            <sphereGeometry args={[0.04, 8, 8]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>
      ))}

      <pointLight position={[0, 0, 0]} intensity={3.5} distance={5} color={primaryColor} />
    </group>
  );
}

function FloatingBubbles({ count = 35 }) {
  const bubbles = useMemo(() => {
    return Array.from({ length: count }, () => ({
      x: (Math.random() - 0.5) * 16,
      y: (Math.random() - 0.5) * 12,
      z: (Math.random() - 0.5) * 10 - 1,
      speed: 0.8 + Math.random() * 1.4,
      scale: 0.08 + Math.random() * 0.18,
      wobbleSpeed: 1 + Math.random() * 2,
      phase: Math.random() * Math.PI * 2,
    }));
  }, [count]);

  const groupRef = useRef();

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const time = state.clock.getElapsedTime();

    groupRef.current.children.forEach((child, i) => {
      const data = bubbles[i];
      if (!data) return;

      child.position.y += data.speed * delta;
      child.position.x = data.x + Math.sin(time * data.wobbleSpeed + data.phase) * 0.3;

      if (child.position.y > 7) {
        child.position.y = -7;
      }
    });
  });

  return (
    <group ref={groupRef}>
      {bubbles.map((b, i) => (
        <mesh key={i} position={[b.x, b.y, b.z]} scale={b.scale}>
          <sphereGeometry args={[1, 16, 16]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#0284c7"
            emissiveIntensity={0.6}
            transparent
            opacity={0.45}
            roughness={0.1}
          />
        </mesh>
      ))}
    </group>
  );
}

function UnderwaterPlankton({ count = 120 }) {
  const pointsRef = useRef();

  const [positions, phases] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const ph = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 12 - 2;
      ph[i] = Math.random() * Math.PI * 2;
    }
    return [pos, ph];
  }, [count]);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const posAttr = pointsRef.current.geometry.attributes.position;
    const time = state.clock.getElapsedTime();

    for (let i = 0; i < count; i++) {
      let y = posAttr.getY(i) + 0.008;
      if (y > 7) y = -7;
      posAttr.setY(i, y);
      posAttr.setX(i, positions[i * 3] + Math.sin(time * 0.5 + phases[i]) * 0.2);
    }
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.09}
        color="#67e8f9"
        transparent
        opacity={0.6}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

function InteractiveCamera() {
  const { camera } = useThree();

  useFrame((state, delta) => {
    const targetX = state.pointer.x * 0.9;
    const targetY = state.pointer.y * 0.6;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, delta * 2.5);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, delta * 2.5);
    camera.lookAt(0, 0, 0);
  });

  return null;
}

export default function LoginBackground3D() {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ fov: 55, position: [0, 0, 7.5], near: 0.1, far: 50 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'default' }}
        onCreated={handleCanvasCreated}
        className="!absolute inset-0"
      >
        <color attach="background" args={[DEEP_WATER]} />
        <fog attach="fog" args={[FOG_COLOR, 6, 25]} />

        <ambientLight intensity={0.55} color="#0c4a6e" />
        <directionalLight position={[0, 10, 4]} intensity={1.4} color="#38bdf8" />
        <pointLight position={[-6, 4, 2]} intensity={2.2} distance={15} color="#06b6d4" />
        <pointLight position={[6, -4, 2]} intensity={1.8} distance={15} color="#3b82f6" />

        <InteractiveCamera />

        <AnimatedFish
          speed={0.9}
          radiusX={4.8}
          radiusY={2.6}
          radiusZ={3.2}
          scale={1.05}
          primaryColor="#22d3ee"
          emissiveColor="#0891b2"
          tailColor="#0e7490"
          followMouse={true}
        />

        <AnimatedFish
          speed={0.7}
          radiusX={5.2}
          radiusY={2.0}
          radiusZ={4.2}
          phase={Math.PI * 0.75}
          scale={0.75}
          primaryColor="#fbbf24"
          emissiveColor="#d97706"
          tailColor="#b45309"
        />

        <AnimatedFish
          speed={0.8}
          radiusX={4.2}
          radiusY={2.8}
          radiusZ={4.8}
          phase={Math.PI * 1.4}
          scale={0.65}
          primaryColor="#f472b6"
          emissiveColor="#db2777"
          tailColor="#9d174d"
        />

        <FloatingBubbles count={40} />
        <UnderwaterPlankton count={130} />
      </Canvas>

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-slate-950/60" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-slate-950/30 to-slate-950/80" />
    </div>
  );
}
