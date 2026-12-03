import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import useInView from '../hooks/useInView';
import useWebGL from './useWebGL';

function seededUnit(seed) {
  const x = Math.sin(seed * 19.31 + 41.7) * 43758.5453;
  return x - Math.floor(x);
}

function CalmRingAndStars({ starCount }) {
  const ringRef = useRef(null);
  const starsRef = useRef(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i += 1) {
      arr[i * 3] = (seededUnit(i + 1) - 0.5) * 14;
      arr[i * 3 + 1] = (seededUnit(i + 201) - 0.5) * 10;
      arr[i * 3 + 2] = (seededUnit(i + 401) - 0.5) * 8 - 2;
    }
    return arr;
  }, [starCount]);

  useFrame((_, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.14;
      ringRef.current.rotation.y += delta * 0.08;
    }
    if (starsRef.current) {
      starsRef.current.rotation.y += delta * 0.02;
    }
  });

  return (
    <>
      <points ref={starsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={starCount}
            array={positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#F4EFE6"
          size={0.045}
          transparent
          opacity={0.7}
          depthWrite={false}
        />
      </points>

      <mesh ref={ringRef} rotation={[0.5, 0.3, 0]}>
        <torusGeometry args={[2.1, 0.022, 16, 100]} />
        <meshStandardMaterial
          color="#F6D58A"
          emissive="#E8B64C"
          emissiveIntensity={0.8}
          transparent
          opacity={0.65}
        />
      </mesh>
    </>
  );
}

export default function AuthScene() {
  const wrapRef = useRef(null);
  const inView = useInView(wrapRef, { threshold: 0.05, once: false });
  const { canRender3D, isMobile } = useWebGL();
  const [contextLost, setContextLost] = useState(false);

  if (!canRender3D || contextLost) {
    return (
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 60% 42%, rgba(232, 182, 76, 0.24), transparent 64%)',
        }}
      />
    );
  }

  return (
    <div ref={wrapRef} aria-hidden="true" style={{ position: 'absolute', inset: 0 }}>
      <Canvas
        dpr={[1, 1.75]}
        frameloop={inView ? 'always' : 'demand'}
        camera={{ position: [0, 0, 6.5], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', () => setContextLost(true));
        }}
      >
        <ambientLight intensity={0.45} />
        <pointLight position={[3, 2, 4]} intensity={1.8} color="#F6D58A" />
        <CalmRingAndStars starCount={isMobile ? 220 : 520} />
      </Canvas>
    </div>
  );
}
