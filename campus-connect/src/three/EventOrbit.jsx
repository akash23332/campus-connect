import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { useNavigate } from 'react-router-dom';
import useInView from '../hooks/useInView';
import useWebGL from './useWebGL';

const CATEGORY_HEX = {
  Tech: '#5CE1E6',
  Cultural: '#FF7A9A',
  Sports: '#4ADE80',
};

function EventOrbNode({ event, index, total, onNavigate }) {
  const meshRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  const orbit = useMemo(() => {
    const angle = (index / Math.max(1, total)) * Math.PI * 2;
    const radius = 2.4 + (index % 3) * 0.95;
    const speed = 0.22 + (index % 4) * 0.05;
    const yOffset = ((index % 3) - 1) * 0.85;
    return { angle, radius, speed, yOffset };
  }, [index, total]);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime() * orbit.speed + orbit.angle;
    meshRef.current.position.set(
      Math.cos(t) * orbit.radius,
      orbit.yOffset + Math.sin(t * 1.3) * 0.28,
      Math.sin(t) * orbit.radius
    );
  });

  const color = CATEGORY_HEX[event.category] || '#E8B64C';

  return (
    <mesh
      ref={meshRef}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
      onClick={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'auto';
        onNavigate(event.id);
      }}
    >
      <sphereGeometry args={[hovered ? 0.36 : 0.28, 24, 24]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={hovered ? 1.4 : 0.75}
        roughness={0.22}
      />
      {hovered && (
        <Html distanceFactor={10} center style={{ pointerEvents: 'none' }}>
          <div
            style={{
              background: 'var(--navy)',
              color: 'var(--text)',
              border: '1px solid var(--gold)',
              borderRadius: 12,
              padding: '8px 12px',
              whiteSpace: 'nowrap',
              fontSize: 13,
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <strong style={{ display: 'block' }}>{event.title}</strong>
            <span style={{ color: 'var(--muted)', fontSize: 11 }}>
              {event.club} · {event.date}
            </span>
          </div>
        </Html>
      )}
    </mesh>
  );
}

export default function EventOrbit({ events }) {
  const wrapRef = useRef(null);
  const navigate = useNavigate();
  const inView = useInView(wrapRef, { threshold: 0.05, once: false });
  const { canRender3D } = useWebGL();
  const [contextLost, setContextLost] = useState(false);

  if (!canRender3D || contextLost) {
    return null;
  }

  return (
    <div
      ref={wrapRef}
      className="glass-surface"
      style={{ height: 480, position: 'relative', overflow: 'hidden' }}
    >
      <Canvas
        dpr={[1, 1.75]}
        frameloop={inView ? 'always' : 'demand'}
        camera={{ position: [0, 2.2, 8.5], fov: 46 }}
        gl={{ antialias: true, alpha: true }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', () => setContextLost(true));
        }}
      >
        <ambientLight intensity={0.5} />
        <pointLight position={[0, 2, 0]} intensity={2.2} color="#F6D58A" />
        <mesh>
          <sphereGeometry args={[0.45, 24, 24]} />
          <meshStandardMaterial color="#F6D58A" emissive="#E8B64C" emissiveIntensity={1.2} />
        </mesh>
        {events.map((ev, idx) => (
          <EventOrbNode
            key={ev.id}
            event={ev}
            index={idx}
            total={events.length}
            onNavigate={(id) => navigate(`/events/${id}`)}
          />
        ))}
      </Canvas>
      <p
        className="muted"
        style={{
          position: 'absolute',
          left: 18,
          bottom: 14,
          fontSize: '0.8rem',
          pointerEvents: 'none',
        }}
      >
        Hover an orb to inspect · Click to open event pass
      </p>
    </div>
  );
}
