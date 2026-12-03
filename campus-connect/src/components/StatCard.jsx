import AnimatedNumber from './AnimatedNumber';

export default function StatCard({ label, value }) {
  return (
    <div className="stat-tile">
      <span className="stat-value">
        <AnimatedNumber value={value} />
      </span>
      <span className="stat-label">{label}</span>
    </div>
  );
}
