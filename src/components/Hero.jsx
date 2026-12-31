import * as S from '../lib/score.js';
import Columns from '../components/Columns.jsx';

export default function Hero({ title, score, due, cfg, practice, children }) {
  if (practice) due = 0; // nothing is owed before 2027 starts
  const g = practice ? { id: 'none', label: 'Practice' } : S.grade(score.total, due);
  return (
    <section className="hero band">
      <div className="wrap split">
        <div className="lead">
          <h1>{title}</h1>
          <p className="big">{S.pct(score.total)}</p>
          <p className={'grade ' + g.id}>{g.label}</p>
          <div className="extra">{children}</div>
        </div>
        <Columns cfg={cfg} score={score} due={due} />
      </div>
    </section>
  );
}
