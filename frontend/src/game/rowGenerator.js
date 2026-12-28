import { LANE_X } from './config';

let nextEntityId = 0;

function shuffled(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function createRow(z, difficulty) {
  const lanes = shuffled(LANE_X.map((_, index) => index));
  const finCount = Math.random() < difficulty * 0.5 ? 2 : 1;

  const fins = lanes.slice(0, finCount).map((lane) => ({ id: nextEntityId++, type: 'fin', lane, z }));
  const pearlLane = lanes[finCount];
  const pearls = [1, 2, 3].map((step) => ({ id: nextEntityId++, type: 'pearl', lane: pearlLane, z: z + step * 3 }));

  return [...fins, ...pearls];
}
