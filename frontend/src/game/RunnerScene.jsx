import { Canvas } from '@react-three/fiber';
import RunnerWorld from './RunnerWorld';
import { handleCanvasCreated } from './canvasUtils';

const DEEP_WATER = '#020617';

export default function RunnerScene({ paused }) {
  return (
    <Canvas
      frameloop={paused ? 'never' : 'always'}
      dpr={[1, 2]}
      camera={{ fov: 60, position: [0, 4.2, 9], near: 0.1, far: 120 }}
      gl={{ antialias: true, powerPreference: 'default' }}
      onCreated={handleCanvasCreated}
      className="!absolute inset-0"
    >
      <color attach="background" args={[DEEP_WATER]} />
      <fog attach="fog" args={[DEEP_WATER, 25, 80]} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[5, 10, 5]} intensity={1.1} />
      <RunnerWorld />
    </Canvas>
  );
}
