import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import useInView from '../hooks/useInView';
import useWebGL from './useWebGL';

const RINGS = [
  { radius: 2.0, opacity: 0.52, tilt: [0.45, 0.25, 0.1], planetColor: '#5CE1E6', speed: 0.42, dir: 1 },
  { radius: 2.8, opacity: 0.38, tilt: [-0.35, 0.5, -0.2], planetColor: '#FF7A9A', speed: 0.3, dir: -1 },
  { radius: 3.6, opacity: 0.26, tilt: [0.65, -0.3, 0.3], planetColor: '#4ADE80', speed: 0.22, dir: 1 },
  { radius: 4.4, opacity: 0.16, tilt: [-0.5, -0.4, 0.15], planetColor: '#F6D58A', speed: 0.16, dir: -1 },
];

function seededUnit(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function StarField({ count }) {
  const pointsRef = useRef(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const r = 7 + seededUnit(i + 1) * 14;
      const theta = seededUnit(i + 101) * Math.PI * 2;
      const phi = Math.acos(2 * seededUnit(i + 503) - 1);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, [count]);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.025;
      pointsRef.current.rotation.x += delta * 0.008;
    }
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
        color="#F4EFE6"
        size={0.045}
        sizeAttenuation
        transparent
        opacity={0.78}
        depthWrite={false}
      />
    </points>
  );
}

function OrbitRing({ ring, index }) {
  const planetRef = useRef(null);

  useFrame(({ clock }) => {
    if (!planetRef.current) return;
    const t = clock.getElapsedTime() * ring.speed * ring.dir + index * 1.4;
    planetRef.current.position.set(
      Math.cos(t) * ring.radius,
      Math.sin(t) * ring.radius,
      0
    );
  });

  return (
    <group rotation={ring.tilt}>
      <mesh>
        <torusGeometry args={[ring.radius, 0.014, 12, 120]} />
        <meshBasicMaterial color="#E8B64C" transparent opacity={ring.opacity} />
      </mesh>
      <mesh ref={planetRef}>
        <sphereGeometry args={[0.13, 18, 18]} />
        <meshStandardMaterial
          color={ring.planetColor}
          emissive={ring.planetColor}
          emissiveIntensity={0.9}
          roughness={0.25}
        />
      </mesh>
    </group>
  );
}

function ObservatoryCluster({ isMobile, pointerRef }) {
  const groupRef = useRef(null);
  const coreWireRef = useRef(null);

  useFrame((_, delta) => {
    if (groupRef.current) {
      const targetY = pointerRef.current.x * 0.8;
      const targetX = pointerRef.current.y * 0.6;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetY,
        0.05
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetX,
        0.05
      );
    }
    if (coreWireRef.current) {
      coreWireRef.current.rotation.y += delta * 0.18;
      coreWireRef.current.rotation.z += delta * 0.09;
    }
  });

  const posX = isMobile ? 0 : 3.2;
  const scale = isMobile ? 0.7 : 1;

  return (
    <group ref={groupRef} position={[posX, 0, 0]} scale={scale}>
      <mesh>
        <sphereGeometry args={[0.55, 28, 28]} />
        <meshStandardMaterial
          color="#F6D58A"
          emissive="#E8B64C"
          emissiveIntensity={1.35}
          roughness={0.2}
        />
      </mesh>

      <mesh ref={coreWireRef}>
        <icosahedronGeometry args={[0.92, 2]} />
        <meshBasicMaterial color="#F6D58A" wireframe transparent opacity={0.45} />
      </mesh>

      {RINGS.map((ring, idx) => (
        <OrbitRing key={ring.radius} ring={ring} index={idx} />
      ))}
    </group>
  );
}

export default function HeroScene() {
  const wrapRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const inView = useInView(wrapRef, { threshold: 0.05, once: false });
  const { canRender3D, isMobile } = useWebGL();
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const onMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      pointerRef.current = { x: nx, y: ny };
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  if (!canRender3D || contextLost) {
    return <div className="hero-fallback" aria-hidden="true" />;
  }

  return (
    <div ref={wrapRef} style={{ width: '100%', height: '100%' }} aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        frameloop={inView ? 'always' : 'demand'}
        camera={{ position: [0, 0, 10.5], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', () => setContextLost(true));
        }}
      >
        <ambientLight intensity={0.45} />
        <pointLight position={[4, 3, 5]} intensity={2.2} color="#F6D58A" />
        <pointLight position={[-6, -3, 2]} intensity={0.8} color="#5CE1E6" />
        <StarField count={isMobile ? 500 : 1400} />
        <ObservatoryCluster isMobile={isMobile} pointerRef={pointerRef} />
      </Canvas>
    </div>
  );
}
