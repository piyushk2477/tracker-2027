import { useState } from 'react';

const forms = {}; // unsent form text, kept while moving between pages

export function useDraft(name, first) {
  const [value, setValue] = useState(() => ({ ...first, ...forms[name] }));
  const put = p =>
    setValue(old => {
      const next = p ? { ...old, ...p } : first;
      forms[name] = next;
      return next;
    });
  return [value, put];
}
