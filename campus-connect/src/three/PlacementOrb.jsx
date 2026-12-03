import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';
import useInView from '../hooks/useInView';
import useWebGL from './useWebGL';

function DistortedOrb({ probability }) {
  const meshRef = useRef(null);

  const { coreColor, emissiveColor, distort, speed } = useMemo(() => {
    const p = Math.min(1, Math.max(0, probability));
    const cool = new THREE.Color('rgb(140, 190, 255)');
    const warm = new THREE.Color('rgb(255, 230, 150)');
    const coolEmit = new THREE.Color('rgb(40, 90, 220)');
    const warmEmit = new THREE.Color('rgb(232, 182, 76)');
    return {
      coreColor: cool.lerp(warm, p).getStyle(),
      emissiveColor: coolEmit.lerp(warmEmit, p).getStyle(),
      distort: 0.22 + p * 0.32,
      speed: 1.6 + p * 2.4,
    };
  }, [probability]);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.35;
      meshRef.current.rotation.x += delta * 0.15;
    }
  });

  return (
    <mesh ref={meshRef} scale={1.75}>
      <sphereGeometry args={[1, 48, 48]} />
      <MeshDistortMaterial
        color={coreColor}
        emissive={emissiveColor}
        emissiveIntensity={0.6 + probability * 0.85}
        roughness={0.18}
        metalness={0.2}
        distort={distort}
        speed={speed}
      />
    </mesh>
  );
}

export default function PlacementOrb({ probability = 0.5 }) {
  const wrapRef = useRef(null);
  const inView = useInView(wrapRef, { threshold: 0.1, once: false });
  const { canRender3D } = useWebGL();
  const [contextLost, setContextLost] = useState(false);

  const p = Math.min(1, Math.max(0, probability));
  const r1 = Math.round(140 + p * (255 - 140));
  const g1 = Math.round(190 + p * (230 - 190));
  const b1 = Math.round(255 + p * (150 - 255));
  const r2 = Math.round(40 + p * (232 - 40));
  const g2 = Math.round(90 + p * (182 - 90));
  const b2 = Math.round(220 + p * (76 - 220));

  if (!canRender3D || contextLost) {
    return (
      <div
        className="css-orb-fallback"
        aria-hidden="true"
        style={{
          background: `radial-gradient(circle at 35% 35%, rgb(${r1}, ${g1}, ${b1}), rgb(${r2}, ${g2}, ${b2}) 72%)`,
          boxShadow: `0 0 ${36 + Math.round(p * 44)}px rgba(${r2}, ${g2}, ${b2}, ${0.35 + p * 0.35})`,
        }}
      />
    );
  }

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0 }}
    >
      <Canvas
        dpr={[1, 1.75]}
        frameloop={inView ? 'always' : 'demand'}
        camera={{ position: [0, 0, 5], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', () => setContextLost(true));
        }}
      >
        <ambientLight intensity={0.65} />
        <pointLight position={[3, 3, 4]} intensity={2.2} color={`rgb(${r1}, ${g1}, ${b1})`} />
        <DistortedOrb probability={p} />
      </Canvas>
    </div>
  );
}
