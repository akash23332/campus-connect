import { useEffect, useState } from 'react';
import useReducedMotion from '../hooks/useReducedMotion';

export default function CursorGlow() {
  const reduced = useReducedMotion();
  const [pos, setPos] = useState({ x: -500, y: -500, visible: false });

  useEffect(() => {
    if (reduced) return undefined;
    if (typeof window === 'undefined' || window.matchMedia?.('(pointer: coarse)').matches) {
      return undefined;
    }

    const onMove = (e) => {
      setPos({ x: e.clientX, y: e.clientY, visible: true });
    };
    const onLeave = () => setPos((prev) => ({ ...prev, visible: false }));

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [reduced]);

  if (reduced || !pos.visible) return null;

  return (
    <div
      className="cursor-glow"
      aria-hidden="true"
      style={{ left: pos.x, top: pos.y }}
    />
  );
}
