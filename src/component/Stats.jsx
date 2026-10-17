const CATS_LABEL = (CATS, k) => CATS[k] ?? CATS.personal;
const WEEKDAYS = ["Baz.", "B.e.", "Ç.a.", "Çər.", "C.a.", "Cüm.", "Şən."];

export default function Stats({ todos, CATS }) {
  const t0 = new Date(); t0.setHours(0, 0, 0, 0);
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(t0); d.setDate(d.getDate() - (6 - i));
    const end = d.getTime() + 864e5;
    return {
      label: WEEKDAYS[d.getDay()],
      n: todos.filter((t) => t.completedAt >= d.getTime() && t.completedAt < end).length,
      today: i === 6,
    };
  });
  const max = Math.max(1, ...days.map((d) => d.n));
  const weekTotal = days.reduce((a, d) => a + d.n, 0);
  const done = todos.filter((t) => t.done).length;
  const late = todos.filter((t) => !t.done && t.due && new Date(t.due) < t0).length;
  const high = todos.filter((t) => !t.done && t.priority === "high").length;

  return (
    <section className="card stats">
      <div className="kpis">
        <div><strong>{weekTotal}</strong><span>Bu həftə tamamlanıb</span></div>
        <div><strong>{done}</strong><span>Ümumi tamamlanan</span></div>
        <div><strong className={late ? "bad" : ""}>{late}</strong><span>Gecikmiş</span></div>
        <div><strong>{high}</strong><span>Vacib və açıq</span></div>
      </div>
      <h2>Son 7 gün</h2>
      <div className="bars" role="img" aria-label="Son 7 gündə tamamlanan tapşırıqlar">
        {days.map((d, i) => (
          <div key={i} className={`bar${d.today ? " today" : ""}`}>
            <b>{d.n}</b>
            <i style={{ height: `${(d.n / max) * 100}%`, animationDelay: `${i * 60}ms` }} />
            <span>{d.label}</span>
          </div>
        ))}
      </div>
      <h2>Kateqoriyalar</h2>
      <ul className="cat-bars">
        {Object.entries(CATS).map(([k, [name, color]]) => {
          const all = todos.filter((t) => CATS_LABEL(CATS, t.category) === CATS[k]).length;
          const dn = todos.filter((t) => t.done && CATS_LABEL(CATS, t.category) === CATS[k]).length;
          return (
            <li key={k}>
              <span>{name}</span>
              <div><i style={{ width: all ? `${(dn / all) * 100}%` : 0, background: color }} /></div>
              <em>{dn}/{all}</em>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
