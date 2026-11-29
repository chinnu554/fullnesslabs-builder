import { useState } from 'react';
import { Hash, Italic, Plus, Trash2, Ungroup, Unlink, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  assignBlockToSection,
  BLOCK_CATALOG,
  BLOCK_TEXT_SLOTS,
  createBlock,
  FONT_FAMILY_OPTIONS,
  FONT_WEIGHT_OPTIONS,
  sanitizeSectionId,
  ungroupSectionBlock,
} from '../../constants/blocks';
import { mediaService } from '../../services/media.service';
import { extractApiError } from '../../utils/formatters';
import Button from '../ui/Button';
import { Input, Textarea } from '../ui/Input';

export function BlockInspector({
  block,
  onChange,
  allBlocks = [],
  onChangeAllBlocks,
  onSelectBlock,
  activeTextSlot = null,
  onSelectTextSlot,
  embedded = false,
}) {
  const [uploading, setUploading] = useState(false);
  const [localTextSlot, setLocalTextSlot] = useState(null);

  if (!block) {
    return (
      <div className="rounded-xl border border-dashed border-border-subtle p-5 text-center text-xs text-text-secondary">
        Click any block in the Bento grid above to edit its content, width, alignment, or card
        style.
      </div>
    );
  }

  const def = BLOCK_CATALOG.find((item) => item.type === block.type);
  const props = block.props || {};
  const style = block.style || {};
  const availableSlots = BLOCK_TEXT_SLOTS[block.type] || [];
  const rawActiveSlot = onSelectTextSlot ? activeTextSlot : localTextSlot;
  const effectiveTextSlot = availableSlots.some((s) => s.key === rawActiveSlot)
    ? rawActiveSlot
    : null;
  const setEffectiveTextSlot = (slotKey) => {
    if (onSelectTextSlot) onSelectTextSlot(slotKey);
    else setLocalTextSlot(slotKey);
  };
  const slotStyle = effectiveTextSlot ? style.slots?.[effectiveTextSlot] || {} : style;
  const activeSlotLabel =
    availableSlots.find((s) => s.key === effectiveTextSlot)?.label || 'Whole Block';

  const sections = allBlocks.filter((b) => b.type === 'section');
  const sectionAnchorChips = sections
    .map((s) => sanitizeSectionId(s.props?.sectionId))
    .filter(Boolean);

  const updateProp = (key, value) => {
    onChange({
      ...block,
      props: { ...props, [key]: value },
    });
  };

  const updateStyle = (key, value) => {
    onChange({
      ...block,
      style: { ...style, [key]: value },
    });
  };

  const updateTargetTypo = (updates) => {
    if (!effectiveTextSlot) {
      onChange({
        ...block,
        style: { ...style, ...updates },
      });
      return;
    }
    const nextSlots = { ...(style.slots || {}) };
    const nextSlotObj = { ...(nextSlots[effectiveTextSlot] || {}), ...updates };
    // Clean empty/default properties from slot override
    if (!nextSlotObj.textColor) delete nextSlotObj.textColor;
    if (!nextSlotObj.fontFamily) delete nextSlotObj.fontFamily;
    if (!nextSlotObj.fontWeight) delete nextSlotObj.fontWeight;
    if (nextSlotObj.italic === undefined) delete nextSlotObj.italic;
    if (!nextSlotObj.fontSize) delete nextSlotObj.fontSize;

    if (Object.keys(nextSlotObj).length === 0) {
      delete nextSlots[effectiveTextSlot];
    } else {
      nextSlots[effectiveTextSlot] = nextSlotObj;
    }
    onChange({
      ...block,
      style: { ...style, slots: nextSlots },
    });
  };

  const handleImageUpload = async (e, onUrlReady) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const media = await mediaService.upload(file, 'general');
      if (onUrlReady) {
        onUrlReady(media.url);
      } else {
        updateProp('url', media.url);
      }
      toast.success('Image uploaded');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to upload image').message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div
      className={
        embedded
          ? 'space-y-3.5'
          : 'space-y-4 rounded-xl border border-border-subtle bg-bg-secondary p-4'
      }
    >
      <div className="flex items-center justify-between border-b border-border-subtle pb-2.5">
        <div className="min-w-0">
          <h3 className="font-heading text-sm font-semibold text-text-primary">
            Adjust: {def?.label || block.type}
          </h3>
          <p className="text-[11px] text-text-secondary">{def?.description}</p>
        </div>
      </div>

      {/* Background Box Size (Width, Height & Inner Padding px) */}
      <div className="space-y-2.5 rounded-xl border border-border-subtle bg-bg-primary/60 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-text-primary">Box Size &amp; Padding</span>
          <div className="flex items-center gap-1">
            {[
              { label: '25%', w: 240 },
              { label: '50%', w: 456 },
              { label: '75%', w: 700 },
              { label: 'Full', w: 936 },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  const cur = block.frame || { x: 32, y: 32, w: 456, h: 180, z: 1, locked: false };
                  const nextX = Math.max(0, Math.min(cur.x ?? 0, 1000 - preset.w));
                  onChange({
                    ...block,
                    frame: { ...cur, x: nextX, w: preset.w },
                  });
                }}
                className={`rounded border px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                  Math.round(block.frame?.w ?? 0) === preset.w
                    ? 'border-accent-primary bg-accent-primary/20 text-accent-primary'
                    : 'border-border-subtle bg-bg-secondary text-text-secondary hover:text-text-primary'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-16 shrink-0 text-[11px] font-medium text-text-secondary">
              Width (W)
            </span>
            <input
              type="range"
              min={40}
              max={1000}
              step={4}
              value={Math.round(block.frame?.w ?? def?.defaultFrame?.w ?? 456)}
              onChange={(e) => {
                const w = Math.max(40, Math.min(1000, Number(e.target.value) || 40));
                const cur = block.frame || { x: 32, y: 32, w, h: 180, z: 1, locked: false };
                onChange({
                  ...block,
                  frame: { ...cur, x: Math.max(0, Math.min(cur.x ?? 0, 1000 - w)), w },
                });
              }}
              className="min-w-0 flex-1 accent-accent-primary"
            />
            <input
              type="number"
              min={40}
              max={1000}
              value={Math.round(block.frame?.w ?? def?.defaultFrame?.w ?? 456)}
              onChange={(e) => {
                const w = Math.max(40, Math.min(1000, Number(e.target.value) || 40));
                const cur = block.frame || { x: 32, y: 32, w, h: 180, z: 1, locked: false };
                onChange({
                  ...block,
                  frame: { ...cur, x: Math.max(0, Math.min(cur.x ?? 0, 1000 - w)), w },
                });
              }}
              className="w-14 shrink-0 rounded border border-border-subtle bg-bg-secondary px-1.5 py-1 text-center font-mono text-xs text-text-primary"
            />
            <span className="w-7 shrink-0 text-right font-mono text-[10px] text-text-secondary">
              px
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-16 shrink-0 text-[11px] font-medium text-text-secondary">
              Height (H)
            </span>
            <input
              type="range"
              min={24}
              max={1200}
              step={4}
              value={Math.min(1200, Math.round(block.frame?.h ?? def?.defaultFrame?.h ?? 180))}
              onChange={(e) => {
                const h = Math.max(24, Math.min(3000, Number(e.target.value) || 24));
                const cur = block.frame || { x: 32, y: 32, w: 456, h, z: 1, locked: false };
                onChange({ ...block, frame: { ...cur, h } });
              }}
              className="min-w-0 flex-1 accent-accent-primary"
            />
            <input
              type="number"
              min={24}
              max={3000}
              value={Math.round(block.frame?.h ?? def?.defaultFrame?.h ?? 180)}
              onChange={(e) => {
                const h = Math.max(24, Math.min(3000, Number(e.target.value) || 24));
                const cur = block.frame || { x: 32, y: 32, w: 456, h, z: 1, locked: false };
                onChange({ ...block, frame: { ...cur, h } });
              }}
              className="w-14 shrink-0 rounded border border-border-subtle bg-bg-secondary px-1.5 py-1 text-center font-mono text-xs text-text-primary"
            />
            <span className="w-7 shrink-0 text-right font-mono text-[10px] text-text-secondary">
              px
            </span>
          </div>
        </div>

        <div className="space-y-2 border-t border-border-subtle/70 pt-2">
          <div className="flex items-center gap-2">
            <span className="w-16 shrink-0 text-[11px] font-medium text-text-secondary">
              Padding X
            </span>
            <input
              type="range"
              min={0}
              max={96}
              step={2}
              value={typeof style.paddingX === 'number' ? style.paddingX : 24}
              onChange={(e) => updateStyle('paddingX', Number(e.target.value))}
              className="min-w-0 flex-1 accent-accent-primary"
            />
            <input
              type="number"
              min={0}
              max={120}
              placeholder="Auto"
              value={style.paddingX ?? ''}
              onChange={(e) => {
                const raw = e.target.value;
                if (raw === '') {
                  updateStyle('paddingX', null);
                  return;
                }
                const val = Number(raw);
                if (!Number.isNaN(val)) {
                  updateStyle('paddingX', Math.max(0, Math.min(120, val)));
                }
              }}
              className="w-14 shrink-0 rounded border border-border-subtle bg-bg-secondary px-1.5 py-1 text-center font-mono text-xs text-text-primary"
            />
            {typeof style.paddingX === 'number' ? (
              <button
                type="button"
                onClick={() => updateStyle('paddingX', null)}
                className="w-7 shrink-0 text-right text-[10px] text-accent-primary hover:underline"
              >
                Auto
              </button>
            ) : (
              <span className="w-7 shrink-0 text-right font-mono text-[10px] text-text-secondary">
                px
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="w-16 shrink-0 text-[11px] font-medium text-text-secondary">
              Padding Y
            </span>
            <input
              type="range"
              min={0}
              max={96}
              step={2}
              value={typeof style.paddingY === 'number' ? style.paddingY : 24}
              onChange={(e) => updateStyle('paddingY', Number(e.target.value))}
              className="min-w-0 flex-1 accent-accent-primary"
            />
            <input
              type="number"
              min={0}
              max={120}
              placeholder="Auto"
              value={style.paddingY ?? ''}
              onChange={(e) => {
                const raw = e.target.value;
                if (raw === '') {
                  updateStyle('paddingY', null);
                  return;
                }
                const val = Number(raw);
                if (!Number.isNaN(val)) {
                  updateStyle('paddingY', Math.max(0, Math.min(120, val)));
                }
              }}
              className="w-14 shrink-0 rounded border border-border-subtle bg-bg-secondary px-1.5 py-1 text-center font-mono text-xs text-text-primary"
            />
            {typeof style.paddingY === 'number' ? (
              <button
                type="button"
                onClick={() => updateStyle('paddingY', null)}
                className="w-7 shrink-0 text-right text-[10px] text-accent-primary hover:underline"
              >
                Auto
              </button>
            ) : (
              <span className="w-7 shrink-0 text-right font-mono text-[10px] text-text-secondary">
                px
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Layout & Visual Style Controls */}
      <div className="space-y-3">
        <div className="space-y-1">
          <label className="text-xs font-medium text-text-secondary">Alignment</label>
          <div className="grid grid-cols-3 gap-1 rounded-lg border border-border-subtle bg-bg-primary p-1">
            {['left', 'center', 'right'].map((align) => (
              <button
                key={align}
                type="button"
                onClick={() => updateStyle('align', align)}
                className={`rounded-md py-1 text-xs font-medium capitalize ${
                  (style.align || 'left') === align
                    ? 'bg-accent-primary text-white'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {align}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-text-secondary">Spacing / Padding</label>
          <div className="grid grid-cols-3 gap-1 rounded-lg border border-border-subtle bg-bg-primary p-1">
            {[
              { id: 'none', label: 'None (0px)', px: null, legacy: 'sm' },
              { id: 'compact', label: 'Compact', px: 12, legacy: 'sm' },
              { id: 'spacious', label: 'Spacious', px: 24, legacy: 'lg' },
            ].map((pad) => {
              const curX = style.paddingX ?? null;
              const curY = style.paddingY ?? null;
              const isActive =
                pad.px === null
                  ? curX === null && curY === null
                  : curX === pad.px && curY === pad.px;
              return (
                <button
                  key={pad.id}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...block,
                      style: {
                        ...style,
                        padding: pad.legacy,
                        paddingX: pad.px,
                        paddingY: pad.px,
                      },
                    })
                  }
                  className={`rounded-md py-1 text-xs font-medium ${
                    isActive
                      ? 'bg-accent-primary text-white'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {pad.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="min-w-0 space-y-1">
            <label className="text-xs font-medium text-text-secondary">Card Style</label>
            <select
              value={style.variant || 'minimal'}
              onChange={(e) => updateStyle('variant', e.target.value)}
              className="w-full rounded-lg border border-border-subtle bg-bg-primary px-2.5 py-1.5 text-xs text-text-primary focus:border-accent-primary focus:outline-none"
            >
              <option value="card">Card</option>
              <option value="default">Subtle Surface</option>
              <option value="accent">Accent Highlight</option>
              <option value="minimal">Minimal</option>
            </select>
          </div>

          <div className="min-w-0 space-y-1">
            <label className="text-xs font-medium text-text-secondary">Corner Radius</label>
            <select
              value={style.radius || 'xl'}
              onChange={(e) => updateStyle('radius', e.target.value)}
              className="w-full rounded-lg border border-border-subtle bg-bg-primary px-2.5 py-1.5 text-xs text-text-primary focus:border-accent-primary focus:outline-none"
            >
              <option value="none">Sharp (0px)</option>
              <option value="md">Medium (8px)</option>
              <option value="xl">Large (16px)</option>
              <option value="2xl">XL (24px)</option>
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs font-medium text-text-secondary">
            <span>Opacity</span>
            <span className="font-mono text-text-primary">{style.opacity ?? 100}%</span>
          </div>
          <input
            type="range"
            min="10"
            max="100"
            step="5"
            value={style.opacity ?? 100}
            onChange={(e) => updateStyle('opacity', Number(e.target.value))}
            className="w-full accent-accent-primary"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center justify-between gap-1 text-xs font-medium text-text-secondary">
              <span className="truncate">Background</span>
              {style.backgroundColor && (
                <button
                  type="button"
                  onClick={() => updateStyle('backgroundColor', '')}
                  className="shrink-0 text-[11px] text-accent-primary hover:underline"
                >
                  Reset
                </button>
              )}
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-border-subtle bg-bg-primary px-2 py-1">
              <input
                type="color"
                value={style.backgroundColor || '#18181B'}
                onChange={(e) => updateStyle('backgroundColor', e.target.value.toUpperCase())}
                className="h-5 w-6 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
              />
              <span className="truncate font-mono text-[11px] text-text-secondary">
                {style.backgroundColor || 'Default'}
              </span>
            </div>
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex items-center justify-between gap-1 text-xs font-medium text-text-secondary">
              <span className="truncate">
                {effectiveTextSlot ? `${activeSlotLabel} Color` : 'Text Color'}
              </span>
              {slotStyle.textColor && (
                <button
                  type="button"
                  onClick={() => updateTargetTypo({ textColor: '' })}
                  className="shrink-0 text-[11px] text-accent-primary hover:underline"
                >
                  Reset
                </button>
              )}
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-border-subtle bg-bg-primary px-2 py-1">
              <input
                type="color"
                value={slotStyle.textColor || style.textColor || '#FAFAFA'}
                onChange={(e) => updateTargetTypo({ textColor: e.target.value.toUpperCase() })}
                className="h-5 w-6 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
              />
              <span className="truncate font-mono text-[11px] text-text-secondary">
                {slotStyle.textColor || 'Default'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Typography Controls (Per-Text-Slot or Whole Block) */}
      <div className="space-y-3 border-t border-border-subtle pt-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-text-primary">
            Typography {effectiveTextSlot ? `— ${activeSlotLabel}` : ''}
          </span>
          {(slotStyle.fontFamily ||
            slotStyle.fontWeight ||
            slotStyle.italic !== undefined && slotStyle.italic !== false ||
            slotStyle.fontSize ||
            (effectiveTextSlot && slotStyle.textColor)) && (
            <button
              type="button"
              onClick={() =>
                updateTargetTypo({
                  textColor: '',
                  fontFamily: '',
                  fontWeight: '',
                  italic: effectiveTextSlot ? undefined : false,
                  fontSize: null,
                })
              }
              className="text-[11px] text-accent-primary hover:underline"
            >
              Reset {effectiveTextSlot ? activeSlotLabel : 'Font'}
            </button>
          )}
        </div>

        {availableSlots.length > 0 && (
          <div className="space-y-1">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setEffectiveTextSlot(null)}
                className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                  !effectiveTextSlot
                    ? 'border-accent-primary bg-accent-primary text-white'
                    : 'border-border-subtle bg-bg-primary text-text-secondary hover:text-text-primary'
                }`}
              >
                Whole Block
              </button>
              {availableSlots.map((slotItem) => {
                const isSlotSelected = effectiveTextSlot === slotItem.key;
                const hasCustom = Boolean(style.slots?.[slotItem.key]);
                return (
                  <button
                    key={slotItem.key}
                    type="button"
                    onClick={() => setEffectiveTextSlot(slotItem.key)}
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                      isSlotSelected
                        ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                        : 'border-border-subtle bg-bg-primary text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    <span>{slotItem.label}</span>
                    {hasCustom && <span className="h-1.5 w-1.5 rounded-full bg-accent-primary" />}
                  </button>
                );
              })}
            </div>
            <p className="text-[10px] text-text-secondary">
              Double-tap any text in Figma Studio to target just that text.
            </p>
          </div>
        )}

        <div className="space-y-2.5">
          <div className="space-y-1">
            <label className="text-xs font-medium text-text-secondary">Font Style</label>
            <select
              value={slotStyle.fontFamily || ''}
              onChange={(e) => updateTargetTypo({ fontFamily: e.target.value })}
              className="w-full rounded-lg border border-border-subtle bg-bg-primary px-2.5 py-1.5 text-xs text-text-primary focus:border-accent-primary focus:outline-none"
            >
              {FONT_FAMILY_OPTIONS.map((font) => (
                <option key={font.id || 'default'} value={font.id}>
                  {font.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-text-secondary">Weight &amp; Italic</label>
            <div className="flex items-center gap-1.5">
              <select
                value={slotStyle.fontWeight || ''}
                onChange={(e) => updateTargetTypo({ fontWeight: e.target.value })}
                className="min-w-0 flex-1 rounded-lg border border-border-subtle bg-bg-primary px-2.5 py-1.5 text-xs text-text-primary focus:border-accent-primary focus:outline-none"
              >
                {FONT_WEIGHT_OPTIONS.map((fw) => (
                  <option key={fw.id || 'default'} value={fw.id}>
                    {fw.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                aria-label="Toggle italic text"
                title="Italic"
                onClick={() => {
                  const currentItalic =
                    slotStyle.italic !== undefined ? slotStyle.italic : Boolean(style.italic);
                  updateTargetTypo({ italic: !currentItalic });
                }}
                className={`inline-flex h-[30px] w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                  (slotStyle.italic !== undefined ? slotStyle.italic : style.italic)
                    ? 'border-accent-primary bg-accent-primary text-white'
                    : 'border-border-subtle bg-bg-primary text-text-secondary hover:text-text-primary'
                }`}
              >
                <Italic className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-medium text-text-secondary">
            <span>Font Size</span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-text-primary">
                {slotStyle.fontSize ? `${slotStyle.fontSize}px` : 'Auto'}
              </span>
              {slotStyle.fontSize && (
                <button
                  type="button"
                  onClick={() => updateTargetTypo({ fontSize: null })}
                  className="text-[11px] text-accent-primary hover:underline"
                >
                  Auto
                </button>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min="10"
              max="72"
              step="1"
              value={slotStyle.fontSize || style.fontSize || 16}
              onChange={(e) => updateTargetTypo({ fontSize: Number(e.target.value) })}
              className="min-w-0 flex-1 accent-accent-primary"
            />
            <input
              type="number"
              min="10"
              max="96"
              placeholder="Auto"
              value={slotStyle.fontSize ?? ''}
              onChange={(e) => {
                const raw = e.target.value;
                if (raw === '') {
                  updateTargetTypo({ fontSize: null });
                  return;
                }
                const parsed = Number(raw);
                if (!Number.isNaN(parsed)) {
                  updateTargetTypo({ fontSize: Math.max(10, Math.min(96, parsed)) });
                }
              }}
              className="w-16 rounded-lg border border-border-subtle bg-bg-primary px-2 py-1 text-center font-mono text-xs text-text-primary focus:border-accent-primary focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Parent Section Assignment for non-section blocks */}
      {block.type !== 'section' && sections.length > 0 && onChangeAllBlocks && (
        <div className="space-y-1.5 border-t border-border-subtle pt-3">
          <label className="text-xs font-medium text-text-secondary">Parent Section Group</label>
          <select
            value={block.parentId || ''}
            onChange={(e) =>
              onChangeAllBlocks(assignBlockToSection(allBlocks, block.id, e.target.value || null))
            }
            className="w-full rounded-lg border border-border-subtle bg-bg-primary px-3 py-1.5 text-xs text-text-primary focus:border-accent-primary focus:outline-none"
          >
            <option value="">None (Top-level canvas element)</option>
            {sections.map((sec) => {
              const sid = sanitizeSectionId(sec.props?.sectionId);
              return (
                <option key={sec.id} value={sec.id}>
                  {sec.props?.title || 'Section'} {sid ? `(#${sid})` : ''}
                </option>
              );
            })}
          </select>
        </div>
      )}

      {/* Block-specific content fields */}
      {block.type === 'section' && (
        <div className="space-y-3 border-t border-border-subtle pt-3">
          <div>
            <Input
              label="Section ID (#anchor)"
              placeholder="e.g. about or featured-work"
              value={props.sectionId || ''}
              onChange={(e) => updateProp('sectionId', sanitizeSectionId(e.target.value))}
            />
            <p className="mt-1 flex items-center gap-1 text-[11px] text-text-secondary">
              <Hash className="h-3 w-3 text-accent-primary" />
              {props.sectionId ? (
                <>
                  Link in navbar using{' '}
                  <code className="rounded bg-bg-primary px-1.5 py-0.5 font-mono text-accent-primary">
                    #{props.sectionId}
                  </code>
                </>
              ) : (
                'Set an ID so navigation links can jump straight to this section.'
              )}
            </p>
          </div>

          <Input
            label="Section Title"
            value={props.title || ''}
            onChange={(e) => updateProp('title', e.target.value)}
          />

          <label className="flex items-center gap-2 text-xs text-text-primary">
            <input
              type="checkbox"
              checked={props.showTitle !== false}
              onChange={(e) => updateProp('showTitle', e.target.checked)}
              className="accent-accent-primary"
            />
            Show section header title
          </label>

          {onChangeAllBlocks && (
            <div className="space-y-2.5 rounded-xl border border-border-subtle bg-bg-primary/60 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-text-primary">
                  Grouped Components ({allBlocks.filter((b) => b.parentId === block.id).length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const next = ungroupSectionBlock(allBlocks, block.id);
                    onChangeAllBlocks(next);
                    onSelectBlock?.(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-border-subtle px-2 py-1 text-[11px] text-text-secondary hover:text-text-primary"
                >
                  <Ungroup className="h-3 w-3" />
                  Ungroup
                </button>
              </div>

              {allBlocks.filter((b) => b.parentId === block.id).length === 0 ? (
                <p className="text-[11px] text-text-secondary">
                  No components grouped yet. Add elements below or attach existing canvas blocks.
                </p>
              ) : (
                <div className="space-y-1">
                  {allBlocks
                    .filter((b) => b.parentId === block.id)
                    .map((child) => {
                      const childDef = BLOCK_CATALOG.find((i) => i.type === child.type);
                      return (
                        <div
                          key={child.id}
                          className="flex items-center justify-between gap-2 rounded-lg border border-border-subtle bg-bg-secondary px-2.5 py-1.5 text-xs"
                        >
                          <button
                            type="button"
                            onClick={() => onSelectBlock?.(child.id)}
                            className="truncate text-left font-medium text-text-primary hover:text-accent-primary"
                          >
                            {childDef?.label || child.type}
                          </button>
                          <button
                            type="button"
                            title="Remove from section"
                            onClick={() =>
                              onChangeAllBlocks(assignBlockToSection(allBlocks, child.id, null))
                            }
                            className="rounded p-1 text-text-secondary hover:text-status-error"
                          >
                            <Unlink className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })}
                </div>
              )}

              {allBlocks.some((b) => b.type !== 'section' && b.parentId !== block.id) && (
                <select
                  value=""
                  onChange={(e) => {
                    if (!e.target.value) return;
                    onChangeAllBlocks(assignBlockToSection(allBlocks, e.target.value, block.id));
                  }}
                  className="w-full rounded-lg border border-border-subtle bg-bg-secondary px-2.5 py-1.5 text-xs text-text-primary focus:border-accent-primary focus:outline-none"
                >
                  <option value="">+ Attach existing element to section...</option>
                  {allBlocks
                    .filter((b) => b.type !== 'section' && b.parentId !== block.id)
                    .map((candidate) => {
                      const cDef = BLOCK_CATALOG.find((i) => i.type === candidate.type);
                      return (
                        <option key={candidate.id} value={candidate.id}>
                          {cDef?.label || candidate.type} ({Math.round(candidate.frame?.x ?? 0)},
                          {Math.round(candidate.frame?.y ?? 0)})
                        </option>
                      );
                    })}
                </select>
              )}

              <div className="space-y-1.5 pt-1">
                <p className="text-[11px] font-medium text-text-secondary">
                  Add New Element Inside
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {['heading', 'text', 'image', 'button', 'links', 'carousel', 'stats'].map((childType) => {
                    const cDef = BLOCK_CATALOG.find((i) => i.type === childType);
                    return (
                      <button
                        key={childType}
                        type="button"
                        onClick={() => {
                          const sf = block.frame || { x: 32, y: 120, w: 520, h: 180, z: 0 };
                          const existingKids = allBlocks.filter((b) => b.parentId === block.id);
                          const bottomY = existingKids.reduce(
                            (m, k) => Math.max(m, (k.frame?.y ?? sf.y) + (k.frame?.h ?? 160)),
                            sf.y + 44
                          );
                          const child = createBlock(childType);
                          const childW = Math.min(child.frame.w, Math.max(160, sf.w - 48));
                          const placedChild = {
                            ...child,
                            parentId: block.id,
                            frame: {
                              ...child.frame,
                              x: sf.x + 24,
                              y: bottomY + 16,
                              w: childW,
                              z: Math.max((sf.z ?? 0) + 1, child.frame.z ?? 1),
                            },
                          };
                          const neededH = Math.max(
                            sf.h,
                            placedChild.frame.y + placedChild.frame.h - sf.y + 24
                          );
                          const nextBlocks = allBlocks
                            .map((b) =>
                              b.id === block.id
                                ? { ...b, frame: { ...sf, h: Math.min(3000, neededH) } }
                                : b
                            )
                            .concat(placedChild);
                          onChangeAllBlocks(nextBlocks);
                          onSelectBlock?.(placedChild.id);
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-border-subtle bg-bg-secondary px-2 py-1 text-[11px] font-medium text-text-primary hover:border-accent-primary"
                      >
                        <Plus className="h-3 w-3 text-accent-primary" />
                        {cDef?.label || childType}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {block.type === 'hero' && (
        <div className="grid grid-cols-2 gap-2 border-t border-border-subtle pt-3 text-xs">
          {[
            { key: 'showAvatar', label: 'Show Avatar' },
            { key: 'showLocation', label: 'Show Location' },
            { key: 'showEmail', label: 'Show Email' },
            { key: 'showSocials', label: 'Show Social Links' },
          ].map((toggle) => (
            <label key={toggle.key} className="flex items-center gap-2 text-text-primary">
              <input
                type="checkbox"
                checked={props[toggle.key] !== false}
                onChange={(e) => updateProp(toggle.key, e.target.checked)}
                className="accent-accent-primary"
              />
              {toggle.label}
            </label>
          ))}
        </div>
      )}

      {block.type === 'heading' && (
        <div className="space-y-3 border-t border-border-subtle pt-3">
          <Input
            label="Heading Text"
            value={props.text || ''}
            onChange={(e) => updateProp('text', e.target.value)}
          />
          <Input
            label="Subtitle"
            value={props.subtitle || ''}
            onChange={(e) => updateProp('subtitle', e.target.value)}
          />
        </div>
      )}

      {block.type === 'text' && (
        <div className="space-y-3 border-t border-border-subtle pt-3">
          <Input
            label="Title"
            value={props.title || ''}
            onChange={(e) => updateProp('title', e.target.value)}
          />
          <Textarea
            label="Body"
            rows={3}
            value={props.body || ''}
            onChange={(e) => updateProp('body', e.target.value)}
          />
        </div>
      )}

      {block.type === 'image' && (
        <div className="space-y-3 border-t border-border-subtle pt-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-text-primary">Image Source</span>
            <label className="cursor-pointer">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleImageUpload}
                className="hidden"
              />
              <span className="inline-flex items-center gap-1 text-xs font-medium text-accent-primary hover:underline">
                <Upload className="h-3.5 w-3.5" />
                {uploading ? 'Uploading...' : 'Upload Image'}
              </span>
            </label>
          </div>
          <Input
            label="Image URL"
            placeholder="https://..."
            value={props.url || ''}
            onChange={(e) => updateProp('url', e.target.value)}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Caption"
              value={props.caption || ''}
              onChange={(e) => updateProp('caption', e.target.value)}
            />
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-text-primary">Corners</label>
              <select
                value={props.rounded || 'xl'}
                onChange={(e) => updateProp('rounded', e.target.value)}
                className="w-full rounded-lg border border-border-subtle bg-bg-primary px-3 py-2.5 text-sm text-text-primary focus:border-accent-primary focus:outline-none"
              >
                <option value="md">Rounded</option>
                <option value="xl">Large Rounded</option>
                <option value="full">Pill / Circle</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {block.type === 'button' && (
        <div className="space-y-3 border-t border-border-subtle pt-3">
          <Input
            label="Button Label"
            value={props.label || ''}
            onChange={(e) => updateProp('label', e.target.value)}
          />
          <div>
            <Input
              label="Destination URL"
              placeholder="#section or https://..."
              value={props.url || ''}
              onChange={(e) => updateProp('url', e.target.value)}
            />
            {sectionAnchorChips.length > 0 && (
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-text-secondary">
                <span>Jump to:</span>
                {sectionAnchorChips.map((anchor) => (
                  <button
                    key={anchor}
                    type="button"
                    onClick={() => updateProp('url', `#${anchor}`)}
                    className="rounded border border-border-subtle bg-bg-primary px-1.5 py-0.5 font-mono text-[10px] text-accent-primary hover:border-accent-primary"
                  >
                    #{anchor}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="min-w-0 space-y-1">
              <label className="text-xs font-medium text-text-secondary">Button Style</label>
              <select
                value={props.buttonVariant || 'solid'}
                onChange={(e) => updateProp('buttonVariant', e.target.value)}
                className="w-full rounded-lg border border-border-subtle bg-bg-primary px-2.5 py-1.5 text-xs text-text-primary focus:border-accent-primary focus:outline-none"
              >
                <option value="solid">Solid Fill</option>
                <option value="outline">Outline</option>
                <option value="ghost">Ghost / Minimal</option>
              </select>
            </div>

            <div className="min-w-0 space-y-1">
              <label className="text-xs font-medium text-text-secondary">Button Size</label>
              <select
                value={props.buttonSize || 'md'}
                onChange={(e) => updateProp('buttonSize', e.target.value)}
                className="w-full rounded-lg border border-border-subtle bg-bg-primary px-2.5 py-1.5 text-xs text-text-primary focus:border-accent-primary focus:outline-none"
              >
                <option value="sm">Small</option>
                <option value="md">Medium</option>
                <option value="lg">Large</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="min-w-0 space-y-1">
              <label className="text-xs font-medium text-text-secondary">Button Shape</label>
              <select
                value={props.rounded || 'xl'}
                onChange={(e) => updateProp('rounded', e.target.value)}
                className="w-full rounded-lg border border-border-subtle bg-bg-primary px-2.5 py-1.5 text-xs text-text-primary focus:border-accent-primary focus:outline-none"
              >
                <option value="md">Rounded</option>
                <option value="xl">Soft Square</option>
                <option value="full">Pill</option>
              </select>
            </div>

            <div className="min-w-0 space-y-1">
              <div className="flex items-center justify-between gap-1 text-xs font-medium text-text-secondary">
                <span className="truncate">Button Color</span>
                {props.buttonColor && (
                  <button
                    type="button"
                    onClick={() => updateProp('buttonColor', '')}
                    className="shrink-0 text-[11px] text-accent-primary hover:underline"
                  >
                    Reset
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2 rounded-lg border border-border-subtle bg-bg-primary px-2 py-1">
                <input
                  type="color"
                  value={props.buttonColor || '#7C3AED'}
                  onChange={(e) => updateProp('buttonColor', e.target.value.toUpperCase())}
                  className="h-5 w-6 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <span className="truncate font-mono text-[11px] text-text-secondary">
                  {props.buttonColor || 'Theme'}
                </span>
              </div>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-text-primary">
            <input
              type="checkbox"
              checked={props.openInNewTab !== false}
              onChange={(e) => updateProp('openInNewTab', e.target.checked)}
              className="accent-accent-primary"
            />
            Open external in new tab
          </label>
        </div>
      )}

      {block.type === 'links' && (
        <div className="space-y-3 border-t border-border-subtle pt-3">
          <Input
            label="Heading (Optional)"
            value={props.title || ''}
            onChange={(e) => updateProp('title', e.target.value)}
          />

          <div className="space-y-1">
            <label className="text-xs font-medium text-text-secondary">Display Layout</label>
            <div className="grid grid-cols-3 gap-1 rounded-lg border border-border-subtle bg-bg-primary p-1">
              {[
                { id: 'list', label: 'List' },
                { id: 'pills', label: 'Pills' },
                { id: 'grid', label: 'Grid' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateProp('layout', opt.id)}
                  className={`rounded-md py-1 text-xs font-medium ${
                    (props.layout || 'list') === opt.id
                      ? 'bg-accent-primary text-white'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-text-primary">
            <input
              type="checkbox"
              checked={props.openInNewTab !== false}
              onChange={(e) => updateProp('openInNewTab', e.target.checked)}
              className="accent-accent-primary"
            />
            Open external links in new tab
          </label>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-text-primary">Links</span>
              {(props.links || []).length < 15 && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    updateProp('links', [
                      ...(props.links || []),
                      { label: 'New Link', url: 'https://fullnesslabs.online' },
                    ])
                  }
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Link
                </Button>
              )}
            </div>
            {(props.links || []).map((link, idx) => (
              <div key={idx} className="grid grid-cols-[1fr_1fr_auto] items-center gap-1.5">
                <input
                  type="text"
                  placeholder="Label"
                  value={link.label}
                  onChange={(e) => {
                    const next = (props.links || []).map((l, lIdx) =>
                      lIdx === idx ? { ...l, label: e.target.value } : l
                    );
                    updateProp('links', next);
                  }}
                  className="rounded-md border border-border-subtle bg-bg-primary px-2 py-1.5 text-xs text-text-primary"
                />
                <input
                  type="text"
                  placeholder="#section or https://..."
                  value={link.url}
                  onChange={(e) => {
                    const next = (props.links || []).map((l, lIdx) =>
                      lIdx === idx ? { ...l, url: e.target.value } : l
                    );
                    updateProp('links', next);
                  }}
                  className="rounded-md border border-border-subtle bg-bg-primary px-2 py-1.5 text-xs text-text-secondary"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateProp(
                      'links',
                      (props.links || []).filter((_, lIdx) => lIdx !== idx)
                    )
                  }
                  className="rounded p-1 text-status-error hover:bg-status-error/15"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            {sectionAnchorChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px] text-text-secondary">
                <span>Sections:</span>
                {sectionAnchorChips.map((anchor) => (
                  <button
                    key={anchor}
                    type="button"
                    onClick={() =>
                      updateProp('links', [
                        ...(props.links || []).slice(0, 14),
                        { label: anchor.replace(/-/g, ' '), url: `#${anchor}` },
                      ])
                    }
                    className="rounded border border-border-subtle bg-bg-primary px-1.5 py-0.5 font-mono text-[10px] text-accent-primary hover:border-accent-primary"
                  >
                    + #{anchor}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {block.type === 'stats' && (
        <div className="space-y-3 border-t border-border-subtle pt-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-text-primary">Stat Items</span>
            {(props.items || []).length < 6 && (
              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  updateProp('items', [...(props.items || []), { label: 'Metric', value: '100%' }])
                }
              >
                <Plus className="h-3.5 w-3.5" />
                Add Stat
              </Button>
            )}
          </div>
          {(props.items || []).map((item, idx) => (
            <div key={idx} className="grid grid-cols-[1fr_1fr_auto] items-center gap-2">
              <input
                type="text"
                placeholder="Value (e.g. 5+)"
                value={item.value}
                onChange={(e) => {
                  const next = (props.items || []).map((s, sIdx) =>
                    sIdx === idx ? { ...s, value: e.target.value } : s
                  );
                  updateProp('items', next);
                }}
                className="rounded-md border border-border-subtle bg-bg-primary px-2.5 py-1.5 text-xs text-text-primary"
              />
              <input
                type="text"
                placeholder="Label"
                value={item.label}
                onChange={(e) => {
                  const next = (props.items || []).map((s, sIdx) =>
                    sIdx === idx ? { ...s, label: e.target.value } : s
                  );
                  updateProp('items', next);
                }}
                className="rounded-md border border-border-subtle bg-bg-primary px-2.5 py-1.5 text-xs text-text-secondary"
              />
              <button
                type="button"
                onClick={() =>
                  updateProp(
                    'items',
                    (props.items || []).filter((_, sIdx) => sIdx !== idx)
                  )
                }
                className="p-1 text-status-error hover:bg-status-error/15 rounded"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {['projects', 'skills', 'experience', 'education', 'socials'].includes(block.type) && (
        <div className="space-y-3 border-t border-border-subtle pt-3">
          <Input
            label="Section Title"
            value={props.title || ''}
            onChange={(e) => updateProp('title', e.target.value)}
          />
          {block.type === 'projects' && (
            <div className="space-y-1">
              <label className="text-xs font-medium text-text-secondary">Project Card Columns</label>
              <div className="grid grid-cols-2 gap-1 rounded-lg border border-border-subtle bg-bg-primary p-1">
                {[1, 2].map((cols) => (
                  <button
                    key={cols}
                    type="button"
                    onClick={() => updateProp('columns', cols)}
                    className={`rounded-md py-1 text-xs font-medium ${
                      (props.columns || 2) === cols
                        ? 'bg-accent-primary text-white'
                        : 'text-text-secondary'
                    }`}
                  >
                    {cols} Column{cols > 1 ? 's' : ''}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {block.type === 'navbar' && (
        <div className="space-y-3 border-t border-border-subtle pt-3">
          <Input
            label="Brand Name"
            value={props.brandText || ''}
            onChange={(e) => updateProp('brandText', e.target.value)}
          />
          <div className="grid gap-2 sm:grid-cols-2">
            <Input
              label="CTA Label"
              value={props.ctaLabel || ''}
              onChange={(e) => updateProp('ctaLabel', e.target.value)}
            />
            <Input
              label="CTA URL"
              placeholder="#contact or https://..."
              value={props.ctaUrl || ''}
              onChange={(e) => updateProp('ctaUrl', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-text-primary">Navigation Links</span>
              {(props.links || []).length < 8 && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    updateProp('links', [
                      ...(props.links || []),
                      { label: 'Link', url: '#section' },
                    ])
                  }
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Link
                </Button>
              )}
            </div>
            {(props.links || []).map((link, idx) => (
              <div key={idx} className="grid grid-cols-[1fr_1fr_auto] items-center gap-1.5">
                <input
                  type="text"
                  placeholder="Label"
                  value={link.label}
                  onChange={(e) => {
                    const next = (props.links || []).map((l, lIdx) =>
                      lIdx === idx ? { ...l, label: e.target.value } : l
                    );
                    updateProp('links', next);
                  }}
                  className="rounded-md border border-border-subtle bg-bg-primary px-2 py-1.5 text-xs text-text-primary"
                />
                <input
                  type="text"
                  placeholder="#projects or https://..."
                  value={link.url}
                  onChange={(e) => {
                    const next = (props.links || []).map((l, lIdx) =>
                      lIdx === idx ? { ...l, url: e.target.value } : l
                    );
                    updateProp('links', next);
                  }}
                  className="rounded-md border border-border-subtle bg-bg-primary px-2 py-1.5 text-xs text-text-secondary"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateProp(
                      'links',
                      (props.links || []).filter((_, lIdx) => lIdx !== idx)
                    )
                  }
                  className="rounded p-1 text-status-error hover:bg-status-error/15"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            {sectionAnchorChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px] text-text-secondary">
                <span>Sections:</span>
                {sectionAnchorChips.map((anchor) => (
                  <button
                    key={anchor}
                    type="button"
                    onClick={() =>
                      updateProp('links', [
                        ...(props.links || []).slice(0, 7),
                        { label: anchor.replace(/-/g, ' '), url: `#${anchor}` },
                      ])
                    }
                    className="rounded border border-border-subtle bg-bg-primary px-1.5 py-0.5 font-mono text-[10px] text-accent-primary hover:border-accent-primary"
                    title={`Add #${anchor} link to navbar`}
                  >
                    + #{anchor}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {block.type === 'carousel' && (
        <div className="space-y-3 border-t border-border-subtle pt-3">
          <Input
            label="Carousel Title"
            value={props.title || ''}
            onChange={(e) => updateProp('title', e.target.value)}
          />
          <label className="flex items-center gap-2 text-xs text-text-primary">
            <input
              type="checkbox"
              checked={Boolean(props.autoPlay)}
              onChange={(e) => updateProp('autoPlay', e.target.checked)}
              className="accent-accent-primary"
            />
            Auto-play slides
          </label>
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-text-primary">Slides</span>
              {(props.slides || []).length < 10 && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    updateProp('slides', [
                      ...(props.slides || []),
                      { imageUrl: '', title: 'New Slide', caption: '' },
                    ])
                  }
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Slide
                </Button>
              )}
            </div>
            {(props.slides || []).map((slide, idx) => (
              <div
                key={idx}
                className="space-y-2 rounded-lg border border-border-subtle bg-bg-primary/60 p-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-text-secondary">
                    Slide #{idx + 1}
                  </span>
                  <div className="flex items-center gap-2">
                    <label className="cursor-pointer text-[11px] text-accent-primary hover:underline">
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={(e) =>
                          handleImageUpload(e, (url) => {
                            const next = (props.slides || []).map((s, sIdx) =>
                              sIdx === idx ? { ...s, imageUrl: url } : s
                            );
                            updateProp('slides', next);
                          })
                        }
                        className="hidden"
                      />
                      Upload
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        updateProp(
                          'slides',
                          (props.slides || []).filter((_, sIdx) => sIdx !== idx)
                        )
                      }
                      className="text-status-error hover:opacity-80"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <input
                  type="text"
                  placeholder="Image URL (https://...)"
                  value={slide.imageUrl || ''}
                  onChange={(e) => {
                    const next = (props.slides || []).map((s, sIdx) =>
                      sIdx === idx ? { ...s, imageUrl: e.target.value } : s
                    );
                    updateProp('slides', next);
                  }}
                  className="w-full rounded-md border border-border-subtle bg-bg-secondary px-2 py-1 text-xs text-text-primary"
                />
                <input
                  type="text"
                  placeholder="Slide Title"
                  value={slide.title || ''}
                  onChange={(e) => {
                    const next = (props.slides || []).map((s, sIdx) =>
                      sIdx === idx ? { ...s, title: e.target.value } : s
                    );
                    updateProp('slides', next);
                  }}
                  className="w-full rounded-md border border-border-subtle bg-bg-secondary px-2 py-1 text-xs text-text-primary"
                />
                <input
                  type="text"
                  placeholder="Caption"
                  value={slide.caption || ''}
                  onChange={(e) => {
                    const next = (props.slides || []).map((s, sIdx) =>
                      sIdx === idx ? { ...s, caption: e.target.value } : s
                    );
                    updateProp('slides', next);
                  }}
                  className="w-full rounded-md border border-border-subtle bg-bg-secondary px-2 py-1 text-xs text-text-secondary"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {block.type === 'footer' && (
        <div className="space-y-3 border-t border-border-subtle pt-3">
          <Input
            label="Brand / Title"
            value={props.brandName || ''}
            onChange={(e) => updateProp('brandName', e.target.value)}
          />
          <Input
            label="Copyright / Tagline"
            value={props.copyright || ''}
            onChange={(e) => updateProp('copyright', e.target.value)}
          />
          <label className="flex items-center gap-2 text-xs text-text-primary">
            <input
              type="checkbox"
              checked={props.showSocials !== false}
              onChange={(e) => updateProp('showSocials', e.target.checked)}
              className="accent-accent-primary"
            />
            Show Social Links
          </label>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-text-primary">Footer Links</span>
              {(props.links || []).length < 8 && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    updateProp('links', [...(props.links || []), { label: 'Home', url: '#' }])
                  }
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Link
                </Button>
              )}
            </div>
            {(props.links || []).map((link, idx) => (
              <div key={idx} className="grid grid-cols-[1fr_1fr_auto] items-center gap-1.5">
                <input
                  type="text"
                  placeholder="Label"
                  value={link.label}
                  onChange={(e) => {
                    const next = (props.links || []).map((l, lIdx) =>
                      lIdx === idx ? { ...l, label: e.target.value } : l
                    );
                    updateProp('links', next);
                  }}
                  className="rounded-md border border-border-subtle bg-bg-primary px-2 py-1.5 text-xs text-text-primary"
                />
                <input
                  type="text"
                  placeholder="# or https://..."
                  value={link.url}
                  onChange={(e) => {
                    const next = (props.links || []).map((l, lIdx) =>
                      lIdx === idx ? { ...l, url: e.target.value } : l
                    );
                    updateProp('links', next);
                  }}
                  className="rounded-md border border-border-subtle bg-bg-primary px-2 py-1.5 text-xs text-text-secondary"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateProp(
                      'links',
                      (props.links || []).filter((_, lIdx) => lIdx !== idx)
                    )
                  }
                  className="rounded p-1 text-status-error hover:bg-status-error/15"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            {sectionAnchorChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px] text-text-secondary">
                <span>Sections:</span>
                {sectionAnchorChips.map((anchor) => (
                  <button
                    key={anchor}
                    type="button"
                    onClick={() =>
                      updateProp('links', [
                        ...(props.links || []).slice(0, 7),
                        { label: anchor.replace(/-/g, ' '), url: `#${anchor}` },
                      ])
                    }
                    className="rounded border border-border-subtle bg-bg-primary px-1.5 py-0.5 font-mono text-[10px] text-accent-primary hover:border-accent-primary"
                    title={`Add #${anchor} link to navbar`}
                  >
                    + #{anchor}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {block.type === 'divider' && (
        <div className="space-y-3 border-t border-border-subtle pt-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-text-secondary">Spacer Height</label>
            <div className="grid grid-cols-3 gap-1 rounded-lg border border-border-subtle bg-bg-primary p-1">
              {['sm', 'md', 'lg'].map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => updateProp('height', h)}
                  className={`rounded-md py-1 text-xs font-medium uppercase ${
                    (props.height || 'md') === h
                      ? 'bg-accent-primary text-white'
                      : 'text-text-secondary'
                  }`}
                >
                  {h}
                </button>
              ))}
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs text-text-primary">
            <input
              type="checkbox"
              checked={props.showLine !== false}
              onChange={(e) => updateProp('showLine', e.target.checked)}
              className="accent-accent-primary"
            />
            Show horizontal divider line
          </label>
        </div>
      )}
    </div>
  );
}

export default BlockInspector;
