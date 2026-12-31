import * as S from '../lib/score.js';
import { cls } from '../lib/util.js';

// The picture: column width = how much the area counts, fill = its score,
// so the coloured share of the whole block is the total score.
export default function Columns({ cfg, score, due }) {
  const areas = cfg.areas.filter(a => score.areas[a.id] != null && a.weight > 0);
  const text = areas.map(a => `${a.name} ${S.pct(score.areas[a.id])}`).join(', ');
  return (
    <figure className="cols">
      <div className="tanks" role="img" aria-label={text}>
        {areas.map(a => (
          <div key={a.id} className="tank" style={{ flexGrow: a.weight }}>
            <i className={a.id} style={{ height: score.areas[a.id] * 100 + '%' }} />
          </div>
        ))}
        {due > 0 && due < 1 && (
          <div className={cls('due', due > 0.88 && 'high')} style={{ bottom: due * 100 + '%' }}>
            <span>Due by now</span>
          </div>
        )}
      </div>
      <div className="names" aria-hidden="true">
        {areas.map(a => (
          <div key={a.id} style={{ flexGrow: a.weight }}>
            <b>{S.pct(score.areas[a.id])}</b>
            <span>{a.name}</span>
          </div>
        ))}
      </div>
    </figure>
  );
}
