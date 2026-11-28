import {
  BarChart2,
  GalleryHorizontal,
  Heading,
  Image as ImageIcon,
  Link2,
  Minus,
  MousePointerClick,
  PanelBottom,
  PanelTop,
  Plus,
  RotateCcw,
  SquareStack,
  Type,
} from 'lucide-react';
import { BLOCK_CATALOG } from '../../constants/blocks';
import Button from '../ui/Button';

const BLOCK_ICONS = {
  section: SquareStack,
  links: Link2,
  navbar: PanelTop,
  heading: Heading,
  text: Type,
  image: ImageIcon,
  carousel: GalleryHorizontal,
  button: MousePointerClick,
  stats: BarChart2,
  footer: PanelBottom,
  divider: Minus,
};

export function ElementPalette({ onAddBlock, onLoadStarter, onClearLayout, hasBlocks }) {
  const categories = ['Elements'];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-heading text-sm font-semibold text-text-primary">Add Elements</h2>
          <p className="text-xs text-text-secondary">Click any element to place it on your canvas.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" onClick={onLoadStarter}>
            <RotateCcw className="h-3.5 w-3.5" />
            {hasBlocks ? 'Reset Starter' : 'Load Starter'}
          </Button>
          {hasBlocks && (
            <Button size="sm" variant="ghost" onClick={onClearLayout}>
              Use Classic
            </Button>
          )}
        </div>
      </div>

      {categories.map((cat) => (
        <div key={cat} className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
            {cat}
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {BLOCK_CATALOG.filter((item) => item.category === cat).map((item) => {
              const Icon = BLOCK_ICONS[item.type] || Plus;
              return (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => onAddBlock(item.type)}
                  className="flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-secondary px-3 py-2 text-left transition-colors hover:border-accent-primary/60 hover:bg-bg-card"
                >
                  <Icon className="h-4 w-4 shrink-0 text-accent-primary" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-text-primary">{item.label}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export default ElementPalette;
