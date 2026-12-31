import {
  Banana,
  BookOpen,
  Check,
  Clapperboard,
  CodeXml,
  Dumbbell,
  Flower2,
  Footprints,
  NotebookPen,
  Sparkles,
  Target,
  Workflow,
} from 'lucide-react';

const ICONS = {
  walk: Footprints,
  meditation: Flower2,
  note: NotebookPen,
  gym: Dumbbell,
  banana: Banana,
  revision: BookOpen,
  development: CodeXml,
  dsa: Workflow,
  script: Clapperboard,
  ai: Sparkles,
};

export default function HabitIcon({ id, on }) {
  const Icon = on ? Check : ICONS[id] || Target;
  return <Icon aria-hidden="true" />;
}
