import { useState } from 'react';

export default function Field({ id, value, type, label, onSave, disabled, min, max, hint }) {
  const [v, setV] = useState(null);
  const commit = () => {
    if (v == null) return;
    const out = type === 'number' ? Math.min(max, Math.max(min, Math.round(+v))) : v.trim();
    if (v !== '' && out !== '' && out === out && out !== value) onSave(out);
    setV(null);
  };
  return (
    <input
      id={id}
      type={type || 'text'}
      inputMode={type === 'number' ? 'numeric' : undefined}
      min={min}
      max={max}
      maxLength={type === 'number' ? undefined : max || 40}
      placeholder={hint}
      aria-label={label}
      disabled={disabled}
      value={v ?? value}
      onChange={e => setV(e.target.value)}
      onBlur={commit}
      onKeyDown={e => e.key === 'Enter' && e.target.blur()}
    />
  );
}
