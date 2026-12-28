export function handleCanvasCreated({ gl, invalidate }) {
  const canvas = gl.domElement;

  const onContextLost = (event) => {
    event.preventDefault();
  };

  const onContextRestored = () => {
    invalidate();
  };

  canvas.addEventListener('webglcontextlost', onContextLost, false);
  canvas.addEventListener('webglcontextrestored', onContextRestored, false);
}
