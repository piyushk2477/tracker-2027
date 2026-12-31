import { Moon, Sun } from 'lucide-react';

export default function ThemeButton({ theme, setTheme }) {
  const to = theme === 'dark' ? 'light' : 'dark';
  return (
    <button id="theme" className="theme" aria-label={`Switch to ${to} theme`} onClick={() => setTheme(to)}>
      {theme === 'dark' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </button>
  );
}
