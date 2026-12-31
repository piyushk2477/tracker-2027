// Everything is kept in this browser's localStorage, one entry per day, reward or setting.
const KEY = 'tracker-2027',
  BACKUP = 'tracker-2027-backup-at';

export function createStore(emit) {
  let docs = {},
    mode = 'loading',
    problem = '';
  const push = () => emit({ docs: { ...docs }, mode, problem });
  function read() {
    let raw = null;
    try {
      raw = localStorage.getItem(KEY);
      docs = raw ? JSON.parse(raw) : {};
    } catch {
      docs = {};
      // Never overwrite data that cannot be read: keep a copy beside it.
      try {
        if (raw) localStorage.setItem(KEY + '-unreadable', raw);
      } catch {
        /* storage is blocked */
      }
    }
    mode = 'ready';
    push();
  }
  function write() {
    try {
      localStorage.setItem(KEY, JSON.stringify(docs));
      problem = '';
      return true;
    } catch {
      problem = 'This browser is blocking storage, so changes will not be kept.';
      return false;
    }
  }
  const onStorage = e => {
    if (e.key === KEY) read();
  }; // another tab changed something
  addEventListener('storage', onStorage);
  navigator.storage?.persist?.().catch(() => {});
  read();
  return {
    save(id, body) {
      docs = { ...docs, [id]: body };
      write();
      push();
    },
    async restore(all) {
      docs = { ...docs, ...all };
      const ok = write();
      push();
      return ok;
    },
    close() {
      removeEventListener('storage', onStorage);
    },
  };
}

export const lastBackup = () => {
  try {
    return +localStorage.getItem(BACKUP) || null;
  } catch {
    return null;
  }
};
export const rememberBackup = t => {
  try {
    localStorage.setItem(BACKUP, t);
  } catch {
    /* storage is blocked */
  }
};
