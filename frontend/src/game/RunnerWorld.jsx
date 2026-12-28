import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils } from 'three';
import { useGameStore } from '../store/useGameStore';
import { useRunnerControls } from './useRunnerControls';
import { createRow } from './rowGenerator';
import { FishPlayer, Pearl, SharkFin } from './Models';
import {
  BASE_SPEED, CAMERA_DISTANCE, CAMERA_HEIGHT, DESPAWN_DISTANCE_BEHIND, DIFFICULTY_RAMP_SECONDS,
  FIRST_ROW_Z, GRAVITY, HIT_DEPTH, JUMP_VELOCITY, LANE_HALF_WIDTH, LANE_X, MAX_SPEED,
  ROW_SPACING, SAFE_JUMP_HEIGHT, SPAWN_DISTANCE_AHEAD, SPEED_RAMP_PER_SECOND, TRACK_CELL_SIZE,
} from './config';

const MAX_FRAME_DELTA = 0.05;
const DISTANCE_REPORT_INTERVAL = 0.1;

export default function RunnerWorld() {
  const playerRef = useRef();
  const trackRef = useRef();
  const controls = useRunnerControls();

  const motion = useRef({
    x: 0, y: 0, z: 0, verticalVelocity: 0,
    elapsed: 0, distanceTimer: 0, nextRowZ: FIRST_ROW_Z,
  });

  const [entities, setEntities] = useState([]);
  const entitiesRef = useRef(entities);

  useFrame(({ camera }, rawDelta) => {
    const store = useGameStore.getState();
    if (store.puzzleOpen) return;

    const delta = Math.min(rawDelta, MAX_FRAME_DELTA);
    const m = motion.current;

    m.elapsed += delta;
    const speed = Math.min(MAX_SPEED, BASE_SPEED + m.elapsed * SPEED_RAMP_PER_SECOND);
    m.z -= speed * delta;
    m.x = MathUtils.damp(m.x, LANE_X[controls.current.targetLane], 14, delta);

    if (controls.current.jumpQueued) {
      if (m.y === 0) m.verticalVelocity = JUMP_VELOCITY;
      controls.current.jumpQueued = false;
    }
    m.verticalVelocity -= GRAVITY * delta;
    m.y += m.verticalVelocity * delta;
    if (m.y <= 0) { m.y = 0; m.verticalVelocity = 0; }

    playerRef.current.position.set(m.x, m.y, m.z);
    camera.position.set(m.x * 0.5, CAMERA_HEIGHT, m.z + CAMERA_DISTANCE);
    camera.lookAt(m.x * 0.5, 1, m.z - 12);
    trackRef.current.position.z = Math.round(m.z / TRACK_CELL_SIZE) * TRACK_CELL_SIZE;

    m.distanceTimer += delta;
    if (m.distanceTimer >= DISTANCE_REPORT_INTERVAL) {
      m.distanceTimer = 0;
      store.updateDistance(Math.floor(-m.z));
    }

    let nextEntities = entitiesRef.current;
    let changed = false;
    const difficulty = Math.min(1, m.elapsed / DIFFICULTY_RAMP_SECONDS);

    while (m.nextRowZ > m.z - SPAWN_DISTANCE_AHEAD) {
      nextEntities = [...nextEntities, ...createRow(m.nextRowZ, difficulty)];
      m.nextRowZ -= ROW_SPACING;
      changed = true;
    }
    if (nextEntities.some((e) => e.z > m.z + DESPAWN_DISTANCE_BEHIND)) {
      nextEntities = nextEntities.filter((e) => e.z <= m.z + DESPAWN_DISTANCE_BEHIND);
      changed = true;
    }

    const consumedIds = new Set();
    for (const entity of nextEntities) {
      const inLane = Math.abs(m.x - LANE_X[entity.lane]) < LANE_HALF_WIDTH;
      const inDepth = Math.abs(m.z - entity.z) < HIT_DEPTH;
      if (!inLane || !inDepth) continue;

      if (entity.type === 'pearl') {
        consumedIds.add(entity.id);
        store.collectPearl();
      } else if (m.y < SAFE_JUMP_HEIGHT) {
        consumedIds.add(entity.id);
        store.openPuzzle();
        break;
      }
    }
    if (consumedIds.size > 0) {
      nextEntities = nextEntities.filter((e) => !consumedIds.has(e.id));
      changed = true;
    }

    if (changed) {
      entitiesRef.current = nextEntities;
      setEntities(nextEntities);
    }
  });

  return (
    <>
      <group ref={trackRef}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -100]}>
          <planeGeometry args={[8, 240]} />
          <meshStandardMaterial color="#082f49" roughness={0.9} />
        </mesh>
        {[-1.25, 1.25].map((x) => (
          <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.02, -100]}>
            <planeGeometry args={[0.06, 240]} />
            <meshBasicMaterial color="#22d3ee" transparent opacity={0.5} />
          </mesh>
        ))}
        <gridHelper args={[240, 120, '#0e7490', '#164e63']} position={[0, 0.01, -100]} />
      </group>

      <FishPlayer ref={playerRef} />

      {entities.map((entity) =>
        entity.type === 'fin'
          ? <SharkFin key={entity.id} x={LANE_X[entity.lane]} z={entity.z} />
          : <Pearl key={entity.id} x={LANE_X[entity.lane]} z={entity.z} />
      )}
    </>
  );
}
