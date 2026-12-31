import { useEffect, useRef, useState } from 'react';

export default function Note({ id, label, hint, text, onSave, disabled }) {
  const [draft, setDraft] = useState(null);
  const live = useRef(null),
    timer = useRef(0);
  const flush = () => {
    clearTimeout(timer.current);
    if (live.current != null) {
      const v = live.current;
      live.current = null;
      onSave(v);
      setDraft(null);
    }
  };
  const latest = useRef(flush);
  latest.current = flush;
  useEffect(() => {
    const go = () => latest.current();
    addEventListener('pagehide', go);
    return () => {
      removeEventListener('pagehide', go);
      go();
    };
  }, []);
  return (
    <textarea
      id={id}
      rows="4"
      disabled={disabled}
      value={draft ?? text}
      aria-label={label}
      placeholder={hint}
      onChange={e => {
        live.current = e.target.value;
        setDraft(e.target.value);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => latest.current(), 800);
      }}
      onBlur={flush}
    />
  );
}
