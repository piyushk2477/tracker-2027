import { CalendarDays, ChartColumn, Gift, ListChecks, Target, Wallet } from 'lucide-react';
import { VIEWS } from '../lib/util.js';

const ICONS = {
  today: ListChecks,
  month: CalendarDays,
  year: ChartColumn,
  money: Wallet,
  rewards: Gift,
  habits: Target,
};

// Shown on phones, within reach of a thumb. Wider screens use the links in the header.
export default function TabBar({ view }) {
  return (
    <nav className="tabs" aria-label="Pages">
      {VIEWS.map(([id, name]) => {
        const Icon = ICONS[id];
        return (
          <a key={id} href={'#' + id} aria-current={view === id ? 'page' : undefined}>
            <Icon aria-hidden="true" />
            <span>{name}</span>
          </a>
        );
      })}
    </nav>
  );
}
