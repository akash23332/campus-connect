import { useRef, useState } from 'react';
import useReducedMotion from '../hooks/useReducedMotion';

export default function TiltCard({ children, className = '', style = {}, maxTilt = 14 }) {
  const cardRef = useRef(null);
  const reduced = useReducedMotion();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: '50%', my: '50%', active: false });

  function handleMove(e) {
    if (reduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      ry: (x - 0.5) * maxTilt,
      rx: (0.5 - y) * maxTilt,
      mx: `${(x * 100).toFixed(1)}%`,
      my: `${(y * 100).toFixed(1)}%`,
      active: true,
    });
  }

  function handleLeave() {
    setTilt({ rx: 0, ry: 0, mx: '50%', my: '50%', active: false });
  }

  const transform =
    !reduced && tilt.active
      ? `rotateY(${tilt.ry.toFixed(2)}deg) rotateX(${tilt.rx.toFixed(2)}deg) translateZ(8px)`
      : 'none';

  return (
    <article
      ref={cardRef}
      className={`tilt-card ${className}`}
      style={{
        ...style,
        '--mx': tilt.mx,
        '--my': tilt.my,
        transform,
      }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <div className="tilt-card-spotlight" aria-hidden="true" />
      {children}
    </article>
  );
}
