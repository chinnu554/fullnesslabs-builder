import { ArrowDown, ArrowUp, Copy, Eye, EyeOff, Lock, Trash2, Ungroup, Unlock } from 'lucide-react';
import { BLOCK_CATALOG, ensureBlockFrames, sanitizeSectionId } from '../../constants/blocks';

export function CanvasLayersList({
  blocks = [],
  selectedId,
  onSelect,
  onBringFront,
  onSendBack,
  onToggleLock,
  onToggleHidden,
  onDuplicate,
  onUngroup,
  onRemove,
}) {
  const framed = ensureBlockFrames(blocks);
  const sectionIds = new Set(framed.filter((b) => b.type === 'section').map((b) => b.id));
  const childrenBySection = new Map();
  const topLevel = [];

  for (const b of framed) {
    if (b.parentId && b.type !== 'section' && sectionIds.has(b.parentId)) {
      const list = childrenBySection.get(b.parentId) || [];
      list.push(b);
      childrenBySection.set(b.parentId, list);
    } else {
      topLevel.push(b);
    }
  }

  const sortedTop = [...topLevel].sort((a, b) => (b.frame?.z ?? 1) - (a.frame?.z ?? 1));
  const orderedRows = [];
  for (const b of sortedTop) {
    orderedRows.push({ block: b, depth: 0 });
    if (b.type === 'section') {
      const kids = [...(childrenBySection.get(b.id) || [])].sort(
        (a, c) => (c.frame?.z ?? 1) - (a.frame?.z ?? 1)
      );
      for (const child of kids) {
        orderedRows.push({ block: child, depth: 1 });
      }
    }
  }

  if (orderedRows.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border-subtle bg-bg-secondary/50 p-5 text-center text-xs text-text-secondary">
        No canvas elements yet. Click <span className="font-medium text-text-primary">Load Starter</span>{' '}
        or open the <span className="font-medium text-text-primary">Figma Canvas Studio</span> to
        drag &amp; resize elements freely.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {orderedRows.map(({ block, depth }) => {
        const def = BLOCK_CATALOG.find((item) => item.type === block.type);
        const f = block.frame;
        const isSelected = block.id === selectedId;
        const sectionAnchor =
          block.type === 'section' ? sanitizeSectionId(block.props?.sectionId) : '';

        return (
          <div
            key={block.id}
            onClick={() => onSelect(block.id)}
            className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition-colors ${
              depth > 0 ? 'ml-5 border-dashed' : ''
            } ${
              isSelected
                ? 'border-accent-primary bg-accent-primary/10'
                : 'border-border-subtle bg-bg-secondary hover:border-zinc-700'
            } ${block.hidden ? 'opacity-50' : ''}`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="truncate text-xs font-semibold text-text-primary">
                  {depth > 0 ? `↳ ${def?.label || block.type}` : def?.label || block.type}
                </p>
                {sectionAnchor && (
                  <span className="rounded bg-bg-card px-1.5 py-0.5 font-mono text-[10px] text-accent-primary">
                    #{sectionAnchor}
                  </span>
                )}
              </div>
              <p className="font-mono text-[11px] text-text-secondary">
                X:{Math.round(f.x)} Y:{Math.round(f.y)} · {Math.round(f.w)}×{Math.round(f.h)}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
              {block.type === 'section' && onUngroup && (
                <button
                  type="button"
                  onClick={() => onUngroup(block.id)}
                  title="Ungroup Section"
                  className="rounded p-1 text-text-secondary hover:bg-bg-card hover:text-text-primary"
                >
                  <Ungroup className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => onBringFront(block.id)}
                title="Bring to Front"
                className="rounded p-1 text-text-secondary hover:bg-bg-card hover:text-text-primary"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onSendBack(block.id)}
                title="Send to Back"
                className="rounded p-1 text-text-secondary hover:bg-bg-card hover:text-text-primary"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onToggleLock(block.id)}
                title={f.locked ? 'Unlock' : 'Lock'}
                className="rounded p-1 text-text-secondary hover:bg-bg-card hover:text-text-primary"
              >
                {f.locked ? (
                  <Lock className="h-3.5 w-3.5 text-amber-400" />
                ) : (
                  <Unlock className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => onToggleHidden(block.id)}
                title={block.hidden ? 'Show' : 'Hide'}
                className="rounded p-1 text-text-secondary hover:bg-bg-card hover:text-text-primary"
              >
                {block.hidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => onDuplicate(block.id)}
                title="Duplicate"
                className="rounded p-1 text-text-secondary hover:bg-bg-card hover:text-text-primary"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onRemove(block.id)}
                title="Delete"
                className="rounded p-1 text-status-error hover:bg-status-error/15"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default CanvasLayersList;
