import { useRef, useState } from 'react';
import useReducedMotion from '../hooks/useReducedMotion';

const CATEGORY_COLOR = {
  Tech: '#5CE1E6',
  Cultural: '#FF7A9A',
  Sports: '#4ADE80',
};

function buildQrPattern(seed = 1) {
  const cells = [];
  for (let i = 0; i < 25; i += 1) {
    const r = Math.floor(i / 5);
    const c = i % 5;
    const isCorner = (r === 0 || r === 4) && (c === 0 || c === 4);
    const val = isCorner || ((seed * 17 + i * 13) % 3 === 0);
    cells.push(val);
  }
  return cells;
}

export default function Ticket({ event }) {
  const wrapRef = useRef(null);
  const reduced = useReducedMotion();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, active: false });

  const seats = Number(event.seats) || 1;
  const registered = Number(event.registered ?? 0);
  const percent = Math.min(100, Math.round((registered / seats) * 100));
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - percent / 100);
  const dotColor = CATEGORY_COLOR[event.category] || '#E8B64C';
  const qrCells = buildQrPattern(Number(event.id) || 7);

  function handleMove(e) {
    if (reduced || !wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      ry: (x - 0.5) * 44,
      rx: (0.5 - y) * 44,
      active: true,
    });
  }

  function handleLeave() {
    setTilt({ rx: 0, ry: 0, active: false });
  }

  const transform =
    !reduced && tilt.active
      ? `rotateY(${tilt.ry.toFixed(2)}deg) rotateX(${tilt.rx.toFixed(2)}deg)`
      : 'none';

  return (
    <div
      ref={wrapRef}
      className="ticket-wrap"
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <article className="ticket" style={{ transform }}>
        <div className="ticket-top">
          <span
            className="cat-badge"
            style={{
              '--accent-color': dotColor,
              '--accent-ink': dotColor,
            }}
          >
            <span className="cat-dot" aria-hidden="true" />
            {event.category}
          </span>
          <h2 className="ticket-title">{event.title}</h2>
          <p className="ticket-meta">
            {event.club} · {event.date}
          </p>
        </div>

        <div className="ticket-perforation" aria-hidden="true">
          <span className="ticket-notch left" />
          <span className="ticket-notch right" />
        </div>

        <div className="ticket-bottom">
          <div className="seat-ring">
            <svg className="seat-ring-svg" viewBox="0 0 88 88" aria-hidden="true">
              <circle
                cx="44"
                cy="44"
                r={radius}
                fill="none"
                stroke="rgba(244, 239, 230, 0.14)"
                strokeWidth="7"
              />
              <circle
                cx="44"
                cy="44"
                r={radius}
                fill="none"
                stroke="#E8B64C"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <div>
              <div className="seat-ring-value">{percent}%</div>
              <div style={{ fontSize: '0.82rem', color: '#B4BDD2' }}>
                {event.registered !== undefined
                  ? `${registered} / ${seats} filled`
                  : `${seats} total seats`}
              </div>
            </div>
          </div>

          <div className="qr-block" aria-hidden="true">
            {qrCells.map((on, idx) => (
              <span key={idx} className={`qr-cell${on ? ' on' : ''}`} />
            ))}
          </div>
        </div>
      </article>
    </div>
  );
}
