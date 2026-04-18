export function StatCard({ eyebrow, value, detail }) {
  return (
    <article className="stat-card">
      <p className="eyebrow">{eyebrow}</p>
      <h3>{value}</h3>
      <p>{detail}</p>
    </article>
  );
}

