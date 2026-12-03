export default function SeatMeter({ registered = 0, seats = 1, accentColor }) {
  const totalBars = 10;
  const ratio = seats > 0 ? Math.min(Math.max(registered / seats, 0), 1) : 0;
  const filledCount = Math.round(ratio * totalBars);

  return (
    <div
      className="seat-meter"
      role="img"
      aria-label={`${registered} of ${seats} seats taken`}
      style={{ '--accent-color': accentColor }}
    >
      {Array.from({ length: totalBars }, (_, idx) => (
        <span
          key={idx}
          className={`seat-bar${idx < filledCount ? ' filled' : ''}`}
        />
      ))}
    </div>
  );
}
