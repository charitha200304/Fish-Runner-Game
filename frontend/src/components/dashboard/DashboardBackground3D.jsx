import { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { handleCanvasCreated } from '../../game/canvasUtils';

const DEEP_WATER = '#020617';
const FOG_COLOR = '#020617';

function HeroPlayerFish({ followMouse = true }) {
  const groupRef = useRef();
  const tailRef = useRef();
  const finLeftRef = useRef();
  const finRightRef = useRef();
  const prevPos = useRef(new THREE.Vector3());

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime() * 0.85;

    let targetX = Math.cos(t * 0.5) * 5.2;
    let targetY = Math.sin(t * 1.1) * 1.8 + 0.4;
    let targetZ = Math.sin(t * 0.5) * 2.8 - 0.5;

    if (followMouse) {
      targetX += state.pointer.x * 2.2;
      targetY += state.pointer.y * 1.4;
    }

    groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, targetX, delta * 2.8);
    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, delta * 2.8);
    groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, targetZ, delta * 2.8);

    const dx = groupRef.current.position.x - prevPos.current.x;
    const dy = groupRef.current.position.y - prevPos.current.y;
    const dz = groupRef.current.position.z - prevPos.current.z;

    if (Math.abs(dx) > 0.0001 || Math.abs(dz) > 0.0001) {
      const targetAngleY = Math.atan2(dx, dz) + Math.PI;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetAngleY, delta * 4.5);
      groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, -dx * 1.8, delta * 3.5);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, dy * 1.4, delta * 3.5);
    }

    prevPos.current.copy(groupRef.current.position);

    if (tailRef.current) {
      tailRef.current.rotation.y = Math.sin(t * 8) * 0.6;
    }

    const finWobble = Math.sin(t * 7) * 0.28;
    if (finLeftRef.current) finLeftRef.current.rotation.z = -0.3 + finWobble;
    if (finRightRef.current) finRightRef.current.rotation.z = 0.3 - finWobble;
  });

  return (
    <group ref={groupRef} scale={1.15}>
      <mesh scale={[0.62, 0.72, 1.25]}>
        <sphereGeometry args={[0.7, 24, 24]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#0891b2"
          emissiveIntensity={0.7}
          roughness={0.25}
          metalness={0.35}
        />
      </mesh>

      <group position={[0, 0, 0.78]}>
        <group ref={tailRef}>
          <mesh position={[0, 0.05, 0.38]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.45, 0.8, 4]} />
            <meshStandardMaterial color="#0e7490" emissive="#155e75" emissiveIntensity={0.5} />
          </mesh>
        </group>
      </group>

      <mesh position={[0, 0.68, -0.05]} rotation={[-Math.PI / 6, 0, 0]}>
        <coneGeometry args={[0.18, 0.62, 4]} />
        <meshStandardMaterial color="#0e7490" emissive="#155e75" emissiveIntensity={0.4} />
      </mesh>

      <mesh ref={finLeftRef} position={[-0.44, -0.05, -0.15]} rotation={[0.4, 0, -0.4]}>
        <boxGeometry args={[0.06, 0.3, 0.48]} />
        <meshStandardMaterial color="#22d3ee" transparent opacity={0.85} />
      </mesh>
      <mesh ref={finRightRef} position={[0.44, -0.05, -0.15]} rotation={[0.4, 0, 0.4]}>
        <boxGeometry args={[0.06, 0.3, 0.48]} />
        <meshStandardMaterial color="#22d3ee" transparent opacity={0.85} />
      </mesh>

      {[-0.29, 0.29].map((x) => (
        <group key={x} position={[x, 0.16, -0.68]}>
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

      <pointLight position={[0, 0, 0]} intensity={4.5} distance={6} color="#22d3ee" />
    </group>
  );
}

function FloatingPearls() {
  const pearlConfigs = useMemo(() => [
    { x: -4.5, y: -1.5, z: -2.5, speed: 1.2, floatOffset: 0 },
    { x: 4.8, y: 1.8, z: -3.0, speed: 1.5, floatOffset: Math.PI * 0.4 },
    { x: -3.2, y: 2.5, z: -4.0, speed: 1.0, floatOffset: Math.PI * 0.8 },
    { x: 3.5, y: -2.2, z: -3.5, speed: 1.3, floatOffset: Math.PI * 1.3 },
  ], []);

  const groupRef = useRef();

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const time = state.clock.getElapsedTime();

    groupRef.current.children.forEach((child, i) => {
      const config = pearlConfigs[i];
      if (!config) return;
      child.rotation.y += delta * 2.2;
      child.position.y = config.y + Math.sin(time * config.speed + config.floatOffset) * 0.4;
    });
  });

  return (
    <group ref={groupRef}>
      {pearlConfigs.map((p, i) => (
        <group key={i} position={[p.x, p.y, p.z]}>
          <mesh scale={[1, 1, 0.38]}>
            <sphereGeometry args={[0.42, 22, 22]} />
            <meshStandardMaterial
              color="#fde68a"
              emissive="#f59e0b"
              emissiveIntensity={0.7}
              roughness={0.15}
              metalness={0.4}
            />
          </mesh>
          <pointLight intensity={2.5} distance={4} color="#f59e0b" />
        </group>
      ))}
    </group>
  );
}

function DistantSharkFin() {
  const finRef = useRef();

  useFrame((state, delta) => {
    if (!finRef.current) return;
    const time = state.clock.getElapsedTime();
    finRef.current.position.x = ((time * 0.8) % 36) - 18;
    finRef.current.position.y = -2.8 + Math.sin(time * 0.8) * 0.15;
  });

  return (
    <group ref={finRef} position={[0, -2.8, -12]}>
      <mesh rotation={[0, Math.PI / 2, 0]}>
        <coneGeometry args={[0.9, 1.9, 4]} />
        <meshStandardMaterial color="#e11d48" emissive="#9f1239" emissiveIntensity={0.6} flatShading />
      </mesh>
      <pointLight intensity={3} distance={7} color="#e11d48" />
    </group>
  );
}

function SchoolOfFish({ count = 4 }) {
  const school = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      offsetX: (i - 1.5) * 0.6,
      offsetY: ((i % 2) - 0.5) * 0.4,
      offsetZ: (i - 1.5) * 0.5,
      speed: 0.6 + i * 0.05,
      phase: i * 0.5,
      color: i % 2 === 0 ? '#fbbf24' : '#ec4899',
      emissive: i % 2 === 0 ? '#d97706' : '#be185d',
    }));
  }, [count]);

  const groupRef = useRef();

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime() * 0.65;

    groupRef.current.children.forEach((child, i) => {
      const s = school[i];
      const localT = t + s.phase;
      child.position.x = Math.sin(localT * 0.7) * 6.5 + s.offsetX;
      child.position.y = Math.cos(localT * 1.1) * 2.2 + s.offsetY - 0.5;
      child.position.z = Math.cos(localT * 0.7) * 3.5 + s.offsetZ - 4.5;
      child.rotation.y = Math.atan2(Math.cos(localT * 0.7), -Math.sin(localT * 0.7)) + Math.PI / 2;
    });
  });

  return (
    <group ref={groupRef}>
      {school.map((s, i) => (
        <group key={i} scale={0.65}>
          <mesh scale={[0.55, 0.65, 1.1]}>
            <sphereGeometry args={[0.6, 16, 16]} />
            <meshStandardMaterial
              color={s.color}
              emissive={s.emissive}
              emissiveIntensity={0.6}
              roughness={0.3}
            />
          </mesh>
          <mesh position={[0, 0, 0.65]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.35, 0.6, 4]} />
            <meshStandardMaterial color={s.emissive} emissive={s.emissive} emissiveIntensity={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function FloatingBubbles({ count = 35 }) {
  const bubbles = useMemo(() => {
    return Array.from({ length: count }, () => ({
      x: (Math.random() - 0.5) * 18,
      y: (Math.random() - 0.5) * 14,
      z: (Math.random() - 0.5) * 10 - 2,
      speed: 0.9 + Math.random() * 1.3,
      scale: 0.08 + Math.random() * 0.18,
      wobble: 1 + Math.random() * 2,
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
      child.position.x = data.x + Math.sin(time * data.wobble + data.phase) * 0.3;
      if (child.position.y > 8) {
        child.position.y = -8;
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
            emissiveIntensity={0.5}
            transparent
            opacity={0.4}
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
      pos[i * 3] = (Math.random() - 0.5) * 22;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 16;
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
      let y = posAttr.getY(i) + 0.007;
      if (y > 8) y = -8;
      posAttr.setY(i, y);
      posAttr.setX(i, positions[i * 3] + Math.sin(time * 0.5 + phases[i]) * 0.2);
    }
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={0.09}
        color="#67e8f9"
        transparent
        opacity={0.55}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

function InteractiveCamera() {
  const { camera } = useThree();

  useFrame((state, delta) => {
    const targetX = state.pointer.x * 1.0;
    const targetY = state.pointer.y * 0.6;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, delta * 2.2);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, delta * 2.2);
    camera.lookAt(0, 0, 0);
  });

  return null;
}

export default function DashboardBackground3D() {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ fov: 55, position: [0, 0, 8], near: 0.1, far: 60 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'default' }}
        onCreated={handleCanvasCreated}
        className="!absolute inset-0"
      >
        <color attach="background" args={[DEEP_WATER]} />
        <fog attach="fog" args={[FOG_COLOR, 8, 30]} />

        <ambientLight intensity={0.55} color="#0c4a6e" />
        <directionalLight position={[2, 12, 5]} intensity={1.5} color="#38bdf8" />
        <pointLight position={[-7, 5, 2]} intensity={2.0} distance={16} color="#06b6d4" />
        <pointLight position={[7, -5, 2]} intensity={1.8} distance={16} color="#3b82f6" />

        <InteractiveCamera />

        <HeroPlayerFish followMouse={true} />

        <FloatingPearls />

        <SchoolOfFish count={4} />

        <DistantSharkFin />

        <FloatingBubbles count={40} />
        <UnderwaterPlankton count={130} />
      </Canvas>

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-slate-950/65" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-slate-950/25 to-slate-950/80" />
    </div>
  );
}
