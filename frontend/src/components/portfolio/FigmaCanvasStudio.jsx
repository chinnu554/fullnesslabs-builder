import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BarChart2,
  Check,
  Copy,
  Eye,
  EyeOff,
  GalleryHorizontal,
  Grid3X3,
  Heading,
  Image as ImageIcon,
  Layers,
  Link2,
  Loader2,
  Lock,
  Minimize2,
  Minus,
  MousePointerClick,
  PanelBottom,
  PanelTop,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  SquareStack,
  Trash2,
  Type,
  Undo2,
  Ungroup,
  Unlock,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  assignBlockToSection,
  BLOCK_CATALOG,
  BLOCK_TEXT_SLOTS,
  CANVAS_WIDTH,
  createBlock,
  duplicateBlockGroup,
  ensureBlockFrames,
  FONT_FAMILY_OPTIONS,
  groupBlocksIntoSection,
  moveBlockGroup,
  removeBlockGroup,
  sanitizeSectionId,
  ungroupSectionBlock,
} from '../../constants/blocks';
import { ENV } from '../../constants/config';
import BlockInspector from '../forms/BlockInspector';
import {
  BentoBlockContent,
  getBlockInlineStyle,
  getBlockSurfaceClass,
  THEME_TOKENS,
} from './BentoBlocksRenderer';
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
  divider: Minus,
  footer: PanelBottom,
};

const RESIZE_HANDLES = [
  { id: 'nw', cursor: 'nwse-resize', pos: '-top-1.5 -left-1.5' },
  { id: 'n', cursor: 'ns-resize', pos: '-top-1.5 left-1/2 -translate-x-1/2' },
  { id: 'ne', cursor: 'nesw-resize', pos: '-top-1.5 -right-1.5' },
  { id: 'e', cursor: 'ew-resize', pos: 'top-1/2 -right-1.5 -translate-y-1/2' },
  { id: 'se', cursor: 'nwse-resize', pos: '-bottom-1.5 -right-1.5' },
  { id: 's', cursor: 'ns-resize', pos: '-bottom-1.5 left-1/2 -translate-x-1/2' },
  { id: 'sw', cursor: 'nesw-resize', pos: '-bottom-1.5 -left-1.5' },
  { id: 'w', cursor: 'ew-resize', pos: 'top-1/2 -left-1.5 -translate-y-1/2' },
];

const SNAP_SIZE = 8;
const MIN_W = 40;
const MIN_H = 24;

function snapValue(val, enabled) {
  return enabled ? Math.round(val / SNAP_SIZE) * SNAP_SIZE : Math.round(val);
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function FigmaCanvasStudio({
  isOpen,
  onClose,
  portfolio,
  blocks,
  canvasHeight,
  canvasBackgroundColor = '',
  selectedBlockId,
  onSelectBlock,
  onChangeBlocks,
  onChangeCanvasHeight,
  onChangeCanvasBackgroundColor,
  onLoadStarter,
  saveState,
  isDirty,
  onSaveNow,
}) {
  const [leftTab, setLeftTab] = useState('elements'); // elements | layers
  const [showLeftDrawer, setShowLeftDrawer] = useState(false);
  const [showDesignDrawer, setShowDesignDrawer] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [activeGuideX, setActiveGuideX] = useState(null);
  const [activeGuideY, setActiveGuideY] = useState(null);
  const [interactionInfo, setInteractionInfo] = useState(null);
  const [multiSelectedIds, setMultiSelectedIds] = useState([]);
  const [activeTextSlot, setActiveTextSlot] = useState(null);
  const [stickyBlockId, setStickyBlockId] = useState(null);

  // Undo/Redo history for Figma-like feel
  const [past, setPast] = useState([]);
  const [future, setFuture] = useState([]);

  const artboardRef = useRef(null);
  const dragSessionRef = useRef(null);
  const lastTapRef = useRef({
    count: 0,
    time: 0,
    blockId: null,
    slot: null,
    x: 0,
    y: 0,
    startFrame: null,
    snapshotBlocks: null,
  });

  const normalizedBlocks = useMemo(() => ensureBlockFrames(blocks), [blocks]);
  const selectedBlock = normalizedBlocks.find((b) => b.id === selectedBlockId) || null;

  useEffect(() => {
    if (!selectedBlockId) {
      setMultiSelectedIds([]);
      setActiveTextSlot(null);
      return;
    }
    setMultiSelectedIds((prev) =>
      prev.includes(selectedBlockId) ? prev : [selectedBlockId]
    );
  }, [selectedBlockId]);

  const groupableSelectedIds = useMemo(() => {
    const raw = multiSelectedIds.length > 0 ? multiSelectedIds : selectedBlockId ? [selectedBlockId] : [];
    const blockMap = new Map(normalizedBlocks.map((b) => [b.id, b]));
    return raw.filter((id) => {
      const b = blockMap.get(id);
      return b && b.type !== 'section';
    });
  }, [multiSelectedIds, selectedBlockId, normalizedBlocks]);

  const templateSlug =
    portfolio?.templateId?.slug || portfolio?.template?.slug || 'modern-dark';
  const theme = THEME_TOKENS[templateSlug] || THEME_TOKENS['modern-dark'];

  const commitBlocks = useCallback(
    (nextBlocks, recordHistory = true) => {
      if (recordHistory) {
        setPast((prev) => [...prev.slice(-24), normalizedBlocks]);
        setFuture([]);
      }
      onChangeBlocks(nextBlocks);
    },
    [normalizedBlocks, onChangeBlocks]
  );

  const handleUpdateActiveSlotStyle = useCallback(
    (updates) => {
      if (!selectedBlock || !activeTextSlot) return;
      const curStyle = selectedBlock.style || {};
      const nextSlots = { ...(curStyle.slots || {}) };
      const nextSlotObj = { ...(nextSlots[activeTextSlot] || {}), ...updates };
      if (!nextSlotObj.textColor) delete nextSlotObj.textColor;
      if (!nextSlotObj.fontFamily) delete nextSlotObj.fontFamily;
      if (!nextSlotObj.fontWeight) delete nextSlotObj.fontWeight;
      if (nextSlotObj.italic === undefined) delete nextSlotObj.italic;
      if (!nextSlotObj.fontSize) delete nextSlotObj.fontSize;
      if (Object.keys(nextSlotObj).length === 0) delete nextSlots[activeTextSlot];
      else nextSlots[activeTextSlot] = nextSlotObj;
      const next = normalizedBlocks.map((b) =>
        b.id === selectedBlock.id ? { ...b, style: { ...curStyle, slots: nextSlots } } : b
      );
      commitBlocks(next);
    },
    [selectedBlock, activeTextSlot, normalizedBlocks, commitBlocks]
  );

  const handleUndo = useCallback(() => {
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    setPast((prev) => prev.slice(0, -1));
    setFuture((prev) => [normalizedBlocks, ...prev.slice(0, 24)]);
    onChangeBlocks(previous);
  }, [past, normalizedBlocks, onChangeBlocks]);

  const handleRedo = useCallback(() => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((prev) => prev.slice(1));
    setPast((prev) => [...prev.slice(-24), normalizedBlocks]);
    onChangeBlocks(next);
  }, [future, normalizedBlocks, onChangeBlocks]);

  const updateBlockById = useCallback(
    (blockId, updater, recordHistory = true) => {
      const next = normalizedBlocks.map((b) =>
        b.id === blockId ? (typeof updater === 'function' ? updater(b) : updater) : b
      );
      commitBlocks(next, recordHistory);
    },
    [normalizedBlocks, commitBlocks]
  );

  const handleAddElement = useCallback(
    (type, dropCoords = null) => {
      const maxZ = normalizedBlocks.reduce((m, b) => Math.max(m, b.frame?.z || 1), 0);
      const base = createBlock(type);
      const w = base.frame.w;
      const h = base.frame.h;
      const x = dropCoords
        ? clamp(snapValue(dropCoords.x - w / 2, snapToGrid), 0, CANVAS_WIDTH - w)
        : clamp(snapValue((CANVAS_WIDTH - w) / 2, snapToGrid), 0, CANVAS_WIDTH - w);
      const y = dropCoords
        ? clamp(snapValue(dropCoords.y - h / 2, snapToGrid), 0, 5500)
        : clamp(32 + normalizedBlocks.length * 36, 0, Math.max(400, canvasHeight - h));

      let targetParentId = null;
      if (type !== 'section') {
        if (dropCoords) {
          const hitSection = [...normalizedBlocks]
            .filter((b) => b.type === 'section' && !b.hidden && b.frame)
            .sort((a, b) => (b.frame.z ?? 0) - (a.frame.z ?? 0))
            .find(
              (s) =>
                dropCoords.x >= s.frame.x &&
                dropCoords.x <= s.frame.x + s.frame.w &&
                dropCoords.y >= s.frame.y &&
                dropCoords.y <= s.frame.y + s.frame.h
            );
          if (hitSection) targetParentId = hitSection.id;
        } else if (selectedBlock?.type === 'section') {
          targetParentId = selectedBlock.id;
        }
      }

      const created = {
        ...base,
        parentId: targetParentId,
        frame: {
          ...base.frame,
          x,
          y,
          z: type === 'section' ? 0 : maxZ + 1,
        },
      };

      const nextList = targetParentId
        ? assignBlockToSection([...normalizedBlocks, created], created.id, targetParentId)
        : type === 'section'
          ? [created, ...normalizedBlocks]
          : [...normalizedBlocks, created];

      commitBlocks(nextList);
      onSelectBlock(created.id);
      setShowDesignDrawer(true);
    },
    [
      normalizedBlocks,
      selectedBlock,
      snapToGrid,
      canvasHeight,
      commitBlocks,
      onSelectBlock,
    ]
  );

  const handleGroupSelected = useCallback(() => {
    if (groupableSelectedIds.length === 0) return;
    const { blocks: nextBlocks, section } = groupBlocksIntoSection(
      normalizedBlocks,
      groupableSelectedIds
    );
    commitBlocks(nextBlocks);
    setMultiSelectedIds([section.id]);
    onSelectBlock(section.id);
  }, [groupableSelectedIds, normalizedBlocks, commitBlocks, onSelectBlock]);

  const handleUngroupSection = useCallback(
    (sectionId) => {
      commitBlocks(ungroupSectionBlock(normalizedBlocks, sectionId));
      if (selectedBlockId === sectionId) {
        onSelectBlock(null);
      }
    },
    [normalizedBlocks, commitBlocks, selectedBlockId, onSelectBlock]
  );

  const handleDuplicate = useCallback(
    (blockId) => {
      const { blocks: nextBlocks, duplicated } = duplicateBlockGroup(normalizedBlocks, blockId);
      if (!duplicated) return;
      commitBlocks(nextBlocks);
      onSelectBlock(duplicated.id);
    },
    [normalizedBlocks, commitBlocks, onSelectBlock]
  );

  const handleDelete = useCallback(
    (blockId) => {
      commitBlocks(removeBlockGroup(normalizedBlocks, blockId));
      if (selectedBlockId === blockId) {
        onSelectBlock(null);
      }
    },
    [normalizedBlocks, commitBlocks, selectedBlockId, onSelectBlock]
  );

  const handleBringFront = (blockId) => {
    const maxZ = normalizedBlocks.reduce((m, b) => Math.max(m, b.frame?.z || 1), 0);
    updateBlockById(blockId, (b) => ({ ...b, frame: { ...b.frame, z: maxZ + 1 } }));
  };

  const handleSendBack = (blockId) => {
    const minZ = normalizedBlocks.reduce((m, b) => Math.min(m, b.frame?.z ?? 1), 1);
    updateBlockById(blockId, (b) => ({
      ...b,
      frame: { ...b.frame, z: Math.max(0, minZ - 1) },
    }));
  };

  const getBoardScale = useCallback(() => {
    const rect = artboardRef.current?.getBoundingClientRect();
    const widthPx = rect?.width || CANVAS_WIDTH * zoom;
    return {
      rect,
      pxPerUnitX: Math.max(0.1, widthPx / CANVAS_WIDTH),
      pxPerUnitY: Math.max(0.1, zoom),
    };
  }, [zoom]);

  const applyDragPosition = useCallback(
    (session, clientX, clientY) => {
      if (!session) return;
      const { rect, pxPerUnitX, pxPerUnitY } = getBoardScale();

      if (session.mode === 'artboard-height') {
        const dy = (clientY - session.startClientY) / pxPerUnitY;
        const nextH = clamp(snapValue(session.startHeight + dy, snapToGrid), 600, 6000);
        onChangeCanvasHeight(nextH);
        setInteractionInfo(`Canvas Height: ${nextH}px`);
        return;
      }

      const startF = session.startFrame;
      let nextX = startF.x;
      let nextY = startF.y;
      let nextW = startF.w;
      let nextH = startF.h;

      if (session.mode === 'move' || session.mode === 'sticky-move') {
        if (
          rect &&
          typeof session.grabOffsetX === 'number' &&
          typeof session.grabOffsetY === 'number'
        ) {
          const artX = (clientX - rect.left) / pxPerUnitX;
          const artY = (clientY - rect.top) / pxPerUnitY;
          nextX = clamp(
            snapValue(artX - session.grabOffsetX, snapToGrid),
            0,
            CANVAS_WIDTH - startF.w
          );
          nextY = clamp(snapValue(artY - session.grabOffsetY, snapToGrid), 0, 5800);
        } else {
          const dx = (clientX - session.startClientX) / pxPerUnitX;
          const dy = (clientY - session.startClientY) / pxPerUnitY;
          nextX = clamp(snapValue(startF.x + dx, snapToGrid), 0, CANVAS_WIDTH - startF.w);
          nextY = clamp(snapValue(startF.y + dy, snapToGrid), 0, 5800);
        }

        // Smart Figma center alignment guide (500px)
        const centerX = nextX + nextW / 2;
        if (Math.abs(centerX - CANVAS_WIDTH / 2) <= 8) {
          nextX = Math.round(CANVAS_WIDTH / 2 - nextW / 2);
          setActiveGuideX(CANVAS_WIDTH / 2);
        } else {
          setActiveGuideX(null);
        }

        // Edge snap against sibling blocks
        let foundYGuide = null;
        for (const other of normalizedBlocks) {
          if (other.id === session.blockId || !other.frame) continue;
          if (Math.abs(nextY - other.frame.y) <= 6) {
            nextY = other.frame.y;
            foundYGuide = other.frame.y;
            break;
          }
        }
        setActiveGuideY(foundYGuide);
      } else if (session.mode === 'resize') {
        const dx = (clientX - session.startClientX) / pxPerUnitX;
        const dy = (clientY - session.startClientY) / pxPerUnitY;
        const dir = session.handle;
        if (dir.includes('e')) {
          nextW = clamp(snapValue(startF.w + dx, snapToGrid), MIN_W, CANVAS_WIDTH - startF.x);
        }
        if (dir.includes('s')) {
          nextH = clamp(snapValue(startF.h + dy, snapToGrid), MIN_H, 3000);
        }
        if (dir.includes('w')) {
          const proposedX = clamp(
            snapValue(startF.x + dx, snapToGrid),
            0,
            startF.x + startF.w - MIN_W
          );
          nextW = startF.w + (startF.x - proposedX);
          nextX = proposedX;
        }
        if (dir.includes('n')) {
          const proposedY = clamp(
            snapValue(startF.y + dy, snapToGrid),
            0,
            startF.y + startF.h - MIN_H
          );
          nextH = startF.h + (startF.y - proposedY);
          nextY = proposedY;
        }
      }

      setInteractionInfo(
        session.mode === 'sticky-move'
          ? `Click once to drop · X:${Math.round(nextX)} Y:${Math.round(nextY)}`
          : `X:${Math.round(nextX)} Y:${Math.round(nextY)} · ${Math.round(nextW)}×${Math.round(nextH)}`
      );

      const nextFrame = { ...startF, x: nextX, y: nextY, w: nextW, h: nextH };
      onChangeBlocks(
        session.mode === 'move' || session.mode === 'sticky-move'
          ? moveBlockGroup(session.snapshotBlocks, session.blockId, nextFrame)
          : session.snapshotBlocks.map((b) =>
              b.id === session.blockId ? { ...b, frame: nextFrame } : b
            )
      );
    },
    [getBoardScale, snapToGrid, normalizedBlocks, onChangeBlocks, onChangeCanvasHeight]
  );

  // Pointer drag & 8-handle resize engine
  useEffect(() => {
    if (!isOpen) return undefined;

    const handlePointerMove = (e) => {
      const session = dragSessionRef.current;
      if (!session) return;
      session.lastClientX = e.clientX;
      session.lastClientY = e.clientY;
      applyDragPosition(session, e.clientX, e.clientY);
    };

    const handlePointerUp = () => {
      const session = dragSessionRef.current;
      if (!session || session.mode === 'sticky-move') return;
      dragSessionRef.current = null;
      setActiveGuideX(null);
      setActiveGuideY(null);
      setInteractionInfo(null);

      if (session.mode !== 'artboard-height') {
        setPast((prev) => [...prev.slice(-24), session.snapshotBlocks]);
        setFuture([]);
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isOpen, applyDragPosition]);

  // Triple-tap sticky cursor drop: single click anywhere drops and places the element
  useEffect(() => {
    if (!isOpen || !stickyBlockId) return undefined;

    const handleStickyDrop = (e) => {
      const session = dragSessionRef.current;
      dragSessionRef.current = null;
      setStickyBlockId(null);
      setActiveGuideX(null);
      setActiveGuideY(null);
      setInteractionInfo(null);

      if (session?.mode === 'sticky-move' && session.snapshotBlocks) {
        setPast((prev) => [...prev.slice(-24), session.snapshotBlocks]);
        setFuture([]);
      }

      e.preventDefault();
      e.stopPropagation();
    };

    window.addEventListener('pointerdown', handleStickyDrop, true);
    return () => window.removeEventListener('pointerdown', handleStickyDrop, true);
  }, [isOpen, stickyBlockId]);

  // Keyboard shortcuts (Esc, arrows, undo/redo, duplicate, delete)
  useEffect(() => {
    if (!isOpen) return undefined;

    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select';

      if (e.key === 'Escape') {
        if (stickyBlockId) {
          dragSessionRef.current = null;
          setStickyBlockId(null);
          setActiveGuideX(null);
          setActiveGuideY(null);
          setInteractionInfo(null);
        } else if (activeTextSlot) {
          setActiveTextSlot(null);
        } else if (selectedBlockId) {
          onSelectBlock(null);
        } else {
          onClose();
        }
        return;
      }

      if (isTyping) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
        return;
      }

      if (!selectedBlock) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        handleDuplicate(selectedBlock.id);
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        handleDelete(selectedBlock.id);
        return;
      }

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) && !selectedBlock.frame?.locked) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        const f = selectedBlock.frame || { x: 0, y: 0, w: 300, h: 120, z: 1 };
        let nx = f.x;
        let ny = f.y;
        if (e.key === 'ArrowLeft') nx = clamp(f.x - step, 0, CANVAS_WIDTH - f.w);
        if (e.key === 'ArrowRight') nx = clamp(f.x + step, 0, CANVAS_WIDTH - f.w);
        if (e.key === 'ArrowUp') ny = Math.max(0, f.y - step);
        if (e.key === 'ArrowDown') ny = f.y + step;
        commitBlocks(moveBlockGroup(normalizedBlocks, selectedBlock.id, { ...f, x: nx, y: ny }));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isOpen,
    normalizedBlocks,
    selectedBlock,
    selectedBlockId,
    activeTextSlot,
    stickyBlockId,
    onSelectBlock,
    onClose,
    handleUndo,
    handleRedo,
    handleDuplicate,
    handleDelete,
    commitBlocks,
  ]);

  if (!isOpen) return null;

  const sectionIdSet = new Set(
    normalizedBlocks.filter((b) => b.type === 'section').map((b) => b.id)
  );
  const childrenBySection = new Map();
  const topLevelBlocks = [];
  for (const b of normalizedBlocks) {
    if (b.parentId && b.type !== 'section' && sectionIdSet.has(b.parentId)) {
      const list = childrenBySection.get(b.parentId) || [];
      list.push(b);
      childrenBySection.set(b.parentId, list);
    } else {
      topLevelBlocks.push(b);
    }
  }
  const topSorted = [...topLevelBlocks].sort((a, b) => (b.frame?.z ?? 1) - (a.frame?.z ?? 1));
  const layersSorted = [];
  for (const b of topSorted) {
    layersSorted.push({ block: b, depth: 0 });
    if (b.type === 'section') {
      const kids = [...(childrenBySection.get(b.id) || [])].sort(
        (a, c) => (c.frame?.z ?? 1) - (a.frame?.z ?? 1)
      );
      for (const child of kids) {
        layersSorted.push({ block: child, depth: 1 });
      }
    }
  }

  const startMove = (e, block) => {
    e.stopPropagation();
    const hitSlot = e.target?.closest?.('[data-text-slot]')?.dataset?.textSlot || null;
    const now = Date.now();
    const prevTap = lastTapRef.current;
    const sameSpotTap =
      prevTap.blockId === block.id &&
      now - prevTap.time < 480 &&
      Math.hypot(e.clientX - prevTap.x, e.clientY - prevTap.y) < 16;

    const nextCount = sameSpotTap ? prevTap.count + 1 : 1;

    if (nextCount >= 3) {
      lastTapRef.current = {
        count: 0,
        time: 0,
        blockId: null,
        slot: null,
        x: 0,
        y: 0,
        startFrame: null,
        snapshotBlocks: null,
      };
      setActiveTextSlot(null);
      setMultiSelectedIds([block.id]);
      onSelectBlock(block.id);
      if (block.frame?.locked) return;

      const targetFrame = prevTap.startFrame || { ...block.frame };
      const { rect, pxPerUnitX, pxPerUnitY } = getBoardScale();
      const grabOffsetX = rect ? (e.clientX - rect.left) / pxPerUnitX - targetFrame.x : 0;
      const grabOffsetY = rect ? (e.clientY - rect.top) / pxPerUnitY - targetFrame.y : 0;

      setShowDesignDrawer(false);
      setStickyBlockId(block.id);
      dragSessionRef.current = {
        mode: 'sticky-move',
        blockId: block.id,
        startClientX: e.clientX,
        startClientY: e.clientY,
        lastClientX: e.clientX,
        lastClientY: e.clientY,
        grabOffsetX,
        grabOffsetY,
        startFrame: targetFrame,
        snapshotBlocks: prevTap.snapshotBlocks || normalizedBlocks,
      };
      setInteractionInfo('Attached to cursor — click once to drop');
      return;
    }

    lastTapRef.current = {
      count: nextCount,
      time: now,
      blockId: block.id,
      slot: hitSlot,
      x: e.clientX,
      y: e.clientY,
      startFrame: nextCount === 1 ? { ...block.frame } : prevTap.startFrame,
      snapshotBlocks: nextCount === 1 ? normalizedBlocks : prevTap.snapshotBlocks,
    };

    if (nextCount === 2 && hitSlot && prevTap.slot === hitSlot) {
      setMultiSelectedIds([block.id]);
      onSelectBlock(block.id);
      setActiveTextSlot(hitSlot);
      setShowDesignDrawer(true);
      return;
    }

    if (block.id !== selectedBlockId || (activeTextSlot && hitSlot !== activeTextSlot)) {
      setActiveTextSlot(null);
    }

    if (e.shiftKey) {
      setMultiSelectedIds((prev) => {
        const exists = prev.includes(block.id);
        const next = exists ? prev.filter((id) => id !== block.id) : [...prev, block.id];
        return next;
      });
      onSelectBlock(block.id);
      setShowDesignDrawer(true);
      return;
    }
    setMultiSelectedIds([block.id]);
    onSelectBlock(block.id);
    setShowDesignDrawer(true);
  };

  const startResize = (e, block, handle) => {
    e.stopPropagation();
    onSelectBlock(block.id);
    if (block.frame?.locked) return;
    dragSessionRef.current = {
      mode: 'resize',
      handle,
      blockId: block.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startFrame: { ...block.frame },
      snapshotBlocks: normalizedBlocks,
    };
  };

  const handleArtboardDrop = (e) => {
    e.preventDefault();
    const type = e.dataTransfer?.getData('application/x-fullness-block');
    if (!type) return;
    const { rect, pxPerUnitX, pxPerUnitY } = getBoardScale();
    if (!rect) return;
    const x = (e.clientX - rect.left) / pxPerUnitX;
    const y = (e.clientY - rect.top) / pxPerUnitY;
    handleAddElement(type, { x, y });
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#0D0D10] text-text-primary select-none">
      {/* Slim Top Toolbar */}
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle bg-bg-secondary px-3 py-1.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (showLeftDrawer && leftTab === 'elements') {
                setShowLeftDrawer(false);
              } else {
                setLeftTab('elements');
                setShowLeftDrawer(true);
              }
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
              showLeftDrawer && leftTab === 'elements'
                ? 'border-accent-primary bg-accent-primary text-white'
                : 'border-border-subtle bg-bg-primary text-text-primary hover:border-accent-primary/60'
            }`}
          >
            <Plus className="h-3.5 w-3.5" />
            Elements
          </button>

          <button
            type="button"
            onClick={() => {
              if (showLeftDrawer && leftTab === 'layers') {
                setShowLeftDrawer(false);
              } else {
                setLeftTab('layers');
                setShowLeftDrawer(true);
              }
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
              showLeftDrawer && leftTab === 'layers'
                ? 'border-accent-primary bg-accent-primary text-white'
                : 'border-border-subtle bg-bg-primary text-text-secondary hover:text-text-primary'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Layers ({normalizedBlocks.length})
          </button>

          <button
            type="button"
            onClick={() => setShowDesignDrawer((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
              showDesignDrawer
                ? 'border-accent-primary bg-accent-primary text-white'
                : 'border-border-subtle bg-bg-primary text-text-secondary hover:text-text-primary'
            }`}
          >
            Design
          </button>

          <span className="hidden rounded border border-border-subtle bg-bg-primary px-2 py-0.5 font-mono text-[11px] text-text-secondary xl:inline-block">
            {portfolio?.username}.{ENV.MAIN_DOMAIN}
          </span>
        </div>

        {/* Center Canvas Controls */}
        <div className="hidden items-center gap-1.5 md:flex">
          <button
            type="button"
            onClick={handleUndo}
            disabled={past.length === 0}
            title="Undo (Ctrl+Z)"
            className="rounded-lg border border-border-subtle bg-bg-primary p-1.5 text-text-secondary hover:text-text-primary disabled:opacity-30"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={future.length === 0}
            title="Redo (Ctrl+Y)"
            className="rounded-lg border border-border-subtle bg-bg-primary p-1.5 text-text-secondary hover:text-text-primary disabled:opacity-30"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>

          <div className="mx-1 h-4 w-px bg-border-subtle" />

          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.1).toFixed(2))))}
            title="Zoom Out"
            className="rounded-lg border border-border-subtle bg-bg-primary p-1.5 text-text-secondary hover:text-text-primary"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="min-w-[52px] rounded-lg border border-border-subtle bg-bg-primary px-2 py-1 font-mono text-xs text-text-primary"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.1).toFixed(2))))}
            title="Zoom In"
            className="rounded-lg border border-border-subtle bg-bg-primary p-1.5 text-text-secondary hover:text-text-primary"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setSnapToGrid((s) => !s)}
            className={`ml-1 inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium ${
              snapToGrid
                ? 'border-accent-primary/50 bg-accent-primary/15 text-accent-primary'
                : 'border-border-subtle bg-bg-primary text-text-secondary'
            }`}
          >
            <Grid3X3 className="h-3.5 w-3.5" />
            Snap 8px
          </button>

          {groupableSelectedIds.length >= 1 && (
            <button
              type="button"
              onClick={handleGroupSelected}
              title="Shift+Click multiple items then Group into a Section"
              className="inline-flex items-center gap-1 rounded-lg border border-accent-violet/50 bg-accent-violet/15 px-2.5 py-1 text-xs font-medium text-accent-violet hover:bg-accent-violet/25"
            >
              <SquareStack className="h-3.5 w-3.5" />
              Group {groupableSelectedIds.length > 1 ? `(${groupableSelectedIds.length})` : ''} into Section
            </button>
          )}
          {selectedBlock?.type === 'section' && (
            <button
              type="button"
              onClick={() => handleUngroupSection(selectedBlock.id)}
              title="Ungroup Section"
              className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-bg-primary px-2.5 py-1 text-xs font-medium text-text-secondary hover:text-text-primary"
            >
              <Ungroup className="h-3.5 w-3.5" />
              Ungroup
            </button>
          )}
        </div>

        {/* Right Save & Exit */}
        <div className="flex items-center gap-2">
          {saveState === 'saving' && (
            <span className="inline-flex items-center gap-1 text-xs text-text-secondary">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-accent-primary" />
              Saving...
            </span>
          )}
          {saveState === 'saved' && !isDirty && (
            <span className="inline-flex items-center gap-1 text-xs text-status-success">
              <Check className="h-3.5 w-3.5" />
              Saved
            </span>
          )}
          {isDirty && saveState !== 'saving' && (
            <span className="text-xs text-amber-400">Unsaved</span>
          )}

          <Button size="sm" variant="secondary" isLoading={saveState === 'saving'} onClick={onSaveNow}>
            <Save className="h-3.5 w-3.5" />
            Save
          </Button>
          <Button size="sm" variant="outline" onClick={onClose}>
            <Minimize2 className="h-3.5 w-3.5" />
            Forms &amp; Settings
          </Button>
        </div>
      </header>

      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Left Floating Drawer: Elements + Layers */}
        {showLeftDrawer && (
          <aside className="absolute bottom-3 left-3 top-3 z-40 flex w-64 max-w-[calc(100vw-24px)] flex-col overflow-hidden rounded-2xl border border-border-subtle bg-bg-secondary/95 shadow-2xl backdrop-blur-md">
            <div className="flex items-center gap-1 border-b border-border-subtle p-1.5">
              {[
                { id: 'elements', label: 'Elements' },
                { id: 'layers', label: `Layers (${normalizedBlocks.length})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setLeftTab(t.id)}
                  className={`flex-1 rounded-md py-1.5 text-xs font-medium ${
                    leftTab === t.id ? 'bg-bg-card text-text-primary' : 'text-text-secondary'
                  }`}
                >
                  {t.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShowLeftDrawer(false)}
                title="Close panel"
                className="rounded p-1 text-text-secondary hover:text-text-primary"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

          <div className="flex-1 overflow-y-auto p-3">
            {leftTab === 'elements' ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] text-text-secondary">Drag onto canvas or click</p>
                  <button
                    type="button"
                    onClick={onLoadStarter}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-accent-primary hover:underline"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Starter
                  </button>
                </div>

                {['Elements'].map((cat) => (
                  <div key={cat} className="space-y-1.5">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-text-secondary">
                      {cat}
                    </p>
                    <div className="space-y-1.5">
                      {BLOCK_CATALOG.map((item) => {
                        if (item.category !== cat) return null;
                        const Icon = BLOCK_ICONS[item.type] || Plus;
                        return (
                          <div
                            key={item.type}
                            draggable
                            onDragStart={(e) => {
                              e.dataTransfer.setData('application/x-fullness-block', item.type);
                            }}
                            onClick={() => handleAddElement(item.type)}
                            className="flex cursor-grab items-center gap-2.5 rounded-lg border border-border-subtle bg-bg-primary/70 px-2.5 py-2 transition-colors hover:border-accent-primary/60 hover:bg-bg-card active:cursor-grabbing"
                          >
                            <Icon className="h-4 w-4 shrink-0 text-accent-primary" />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-medium text-text-primary">
                                {item.label}
                              </p>
                              <p className="truncate text-[10px] text-text-secondary">
                                {item.description}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-1">
                {layersSorted.length === 0 ? (
                  <p className="py-6 text-center text-xs text-text-secondary">No layers yet.</p>
                ) : (
                  layersSorted.map(({ block, depth }) => {
                    const def = BLOCK_CATALOG.find((i) => i.type === block.type);
                    const Icon = BLOCK_ICONS[block.type] || Layers;
                    const isSel = block.id === selectedBlockId || multiSelectedIds.includes(block.id);
                    const secAnchor =
                      block.type === 'section' ? sanitizeSectionId(block.props?.sectionId) : '';
                    return (
                      <div
                        key={block.id}
                        onClick={(e) => {
                          if (e.shiftKey) {
                            setMultiSelectedIds((prev) =>
                              prev.includes(block.id)
                                ? prev.filter((id) => id !== block.id)
                                : [...prev, block.id]
                            );
                          } else {
                            setMultiSelectedIds([block.id]);
                          }
                          onSelectBlock(block.id);
                          setShowDesignDrawer(true);
                        }}
                        className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs ${
                          depth > 0 ? 'ml-4 border-l border-border-subtle/70 pl-2' : ''
                        } ${
                          isSel
                            ? 'bg-accent-primary/20 text-white'
                            : 'text-text-secondary hover:bg-bg-card hover:text-text-primary'
                        } ${block.hidden ? 'opacity-50' : ''}`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <Icon className="h-3.5 w-3.5 shrink-0 text-accent-primary" />
                          <span className="truncate">
                            {depth > 0 ? `↳ ${def?.label || block.type}` : def?.label || block.type}
                          </span>
                          {secAnchor && (
                            <span className="rounded bg-bg-primary px-1 py-0.5 font-mono text-[9px] text-accent-primary">
                              #{secAnchor}
                            </span>
                          )}
                        </span>
                        <span
                          className="flex shrink-0 items-center gap-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              updateBlockById(block.id, (b) => ({
                                ...b,
                                frame: { ...b.frame, locked: !b.frame?.locked },
                              }))
                            }
                            className="p-0.5 hover:text-white"
                            title={block.frame?.locked ? 'Unlock' : 'Lock'}
                          >
                            {block.frame?.locked ? (
                              <Lock className="h-3 w-3 text-amber-400" />
                            ) : (
                              <Unlock className="h-3 w-3 opacity-50" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateBlockById(block.id, (b) => ({ ...b, hidden: !b.hidden }))
                            }
                            className="p-0.5 hover:text-white"
                            title={block.hidden ? 'Show' : 'Hide'}
                          >
                            {block.hidden ? (
                              <EyeOff className="h-3 w-3" />
                            ) : (
                              <Eye className="h-3 w-3 opacity-50" />
                            )}
                          </button>
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </aside>
        )}

        {/* Full-Page Live Canvas */}
        <main
          onClick={() => {
            onSelectBlock(null);
            setShowDesignDrawer(false);
            setShowLeftDrawer(false);
          }}
          onScroll={() => {
            const session = dragSessionRef.current;
            if (session && (session.mode === 'sticky-move' || session.mode === 'move')) {
              applyDragPosition(session, session.lastClientX, session.lastClientY);
            }
          }}
          className="relative flex-1 overflow-auto"
        >
          <div
            className="min-h-full w-full origin-top-left transition-transform duration-75"
            style={{
              width: zoom === 1 ? '100%' : `${100 / zoom}%`,
              transform: zoom === 1 ? undefined : `scale(${zoom})`,
              marginBottom: `${Math.max(0, (zoom - 1) * canvasHeight)}px`,
            }}
          >
            {/* Full-Width Website Artboard */}
            <div
              ref={artboardRef}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleArtboardDrop}
              className={`relative w-full ${theme.page}`}
              style={{
                minHeight: `${canvasHeight}px`,
                backgroundColor: canvasBackgroundColor || undefined,
              }}
            >
              {/* Smart Alignment Guides */}
              {activeGuideX !== null && (
                <div
                  className="pointer-events-none absolute bottom-0 top-0 z-50 w-px bg-pink-500"
                  style={{ left: `${(activeGuideX / CANVAS_WIDTH) * 100}%` }}
                />
              )}
              {activeGuideY !== null && (
                <div
                  className="pointer-events-none absolute left-0 right-0 z-50 h-px bg-pink-500"
                  style={{ top: `${activeGuideY}px` }}
                />
              )}

              {normalizedBlocks.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center p-10 text-center">
                  <p className="font-heading text-xl font-semibold">
                    Drag elements from the left panel onto this artboard
                  </p>
                  <p className="mt-2 max-w-md text-sm text-zinc-400">
                    Position and resize every element freely like Figma—drag corners to resize,
                    align with snap guides, and layer elements.
                  </p>
                  <Button className="mt-5" onClick={onLoadStarter}>
                    Load Starter Canvas
                  </Button>
                </div>
              ) : (
                normalizedBlocks.map((block) => {
                  const f = block.frame || { x: 32, y: 32, w: 400, h: 180, z: 1, locked: false };
                  const isSel = block.id === selectedBlockId;
                  const isStuck = block.id === stickyBlockId;
                  const isMultiSel = isSel || multiSelectedIds.includes(block.id);
                  const def = BLOCK_CATALOG.find((i) => i.type === block.type);
                  const blockSlots = BLOCK_TEXT_SLOTS[block.type] || [];
                  const hasActiveSlot =
                    isSel &&
                    !isStuck &&
                    activeTextSlot &&
                    blockSlots.some((s) => s.key === activeTextSlot);
                  const activeSlotMeta = hasActiveSlot
                    ? blockSlots.find((s) => s.key === activeTextSlot)
                    : null;
                  const activeSlotStyle = hasActiveSlot
                    ? block.style?.slots?.[activeTextSlot] || {}
                    : null;

                  return (
                    <div
                      key={block.id}
                      onPointerDown={(e) => startMove(e, block)}
                      onClick={(e) => e.stopPropagation()}
                      onClickCapture={(e) => e.preventDefault()}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        if (stickyBlockId) return;
                        const hitSlot =
                          e.target?.closest?.('[data-text-slot]')?.dataset?.textSlot ||
                          blockSlots[0]?.key ||
                          null;
                        if (hitSlot) {
                          setMultiSelectedIds([block.id]);
                          onSelectBlock(block.id);
                          setActiveTextSlot(hitSlot);
                        }
                      }}
                      style={{
                        position: 'absolute',
                        left: `${(f.x / CANVAS_WIDTH) * 100}%`,
                        top: `${f.y}px`,
                        width: `${(f.w / CANVAS_WIDTH) * 100}%`,
                        minHeight: `${f.h}px`,
                        '--bh': `${f.h}px`,
                        zIndex: isStuck ? 999 : (f.z ?? 1),
                        opacity: block.hidden ? 0.35 : (block.style?.opacity ?? 100) / 100,
                      }}
                      className={`group flex flex-col ${
                        isStuck
                          ? 'cursor-grabbing ring-2 ring-cyan-400 shadow-2xl'
                          : f.locked
                            ? 'cursor-not-allowed'
                            : 'cursor-pointer'
                      } ${
                        !isStuck && isMultiSel
                          ? 'ring-2 ring-[#8B5CF6]'
                          : !isStuck
                            ? 'hover:ring-1 hover:ring-[#8B5CF6]/60'
                            : ''
                      }`}
                    >
                      {/* Floating Text Slot Mini-Toolbar or Sticky Cursor / Block Label */}
                      {isStuck ? (
                        <div className="pointer-events-none absolute -top-7 left-0 z-50 flex items-center gap-1.5 whitespace-nowrap rounded bg-cyan-500 px-2 py-0.5 text-[10px] font-semibold text-zinc-950 shadow">
                          <span>Pinned to cursor · Click once to drop</span>
                        </div>
                      ) : hasActiveSlot ? (
                        <div
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={(e) => e.stopPropagation()}
                          onDoubleClick={(e) => e.stopPropagation()}
                          className="absolute -top-11 left-0 z-50 flex flex-wrap items-center gap-1.5 whitespace-nowrap rounded-lg border border-amber-400/60 bg-zinc-950/95 px-2 py-1 text-[11px] text-white shadow-xl backdrop-blur"
                        >
                          <span className="rounded bg-amber-500/20 px-1.5 py-0.5 font-medium text-amber-300">
                            {activeSlotMeta?.label || activeTextSlot}
                          </span>
                          <input
                            type="color"
                            title="Text Color"
                            value={activeSlotStyle?.textColor || block.style?.textColor || '#FAFAFA'}
                            onChange={(e) =>
                              handleUpdateActiveSlotStyle({
                                textColor: e.target.value.toUpperCase(),
                              })
                            }
                            className="h-5 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                          />
                          <select
                            title="Font Style"
                            value={activeSlotStyle?.fontFamily || ''}
                            onChange={(e) =>
                              handleUpdateActiveSlotStyle({ fontFamily: e.target.value })
                            }
                            className="rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5 text-[11px] text-white focus:outline-none"
                          >
                            {FONT_FAMILY_OPTIONS.map((font) => (
                              <option key={font.id || 'default'} value={font.id}>
                                {font.label.split(' (')[0]}
                              </option>
                            ))}
                          </select>
                          <input
                            type="number"
                            title="Font Size (px)"
                            min={10}
                            max={96}
                            placeholder="px"
                            value={activeSlotStyle?.fontSize ?? ''}
                            onChange={(e) => {
                              const raw = e.target.value;
                              if (raw === '') {
                                handleUpdateActiveSlotStyle({ fontSize: null });
                                return;
                              }
                              const parsed = Number(raw);
                              if (!Number.isNaN(parsed)) {
                                handleUpdateActiveSlotStyle({
                                  fontSize: clamp(parsed, 10, 96),
                                });
                              }
                            }}
                            className="w-12 rounded border border-zinc-700 bg-zinc-900 px-1.5 py-0.5 text-center font-mono text-[11px] text-white focus:outline-none"
                          />
                          <button
                            type="button"
                            title="Bold"
                            onClick={() =>
                              handleUpdateActiveSlotStyle({
                                fontWeight: activeSlotStyle?.fontWeight === 'bold' ? '' : 'bold',
                              })
                            }
                            className={`rounded px-1.5 py-0.5 font-bold ${
                              activeSlotStyle?.fontWeight === 'bold'
                                ? 'bg-accent-primary text-white'
                                : 'bg-zinc-800 text-zinc-300 hover:text-white'
                            }`}
                          >
                            B
                          </button>
                          <button
                            type="button"
                            title="Italic"
                            onClick={() => {
                              const cur =
                                activeSlotStyle?.italic !== undefined
                                  ? activeSlotStyle.italic
                                  : Boolean(block.style?.italic);
                              handleUpdateActiveSlotStyle({ italic: !cur });
                            }}
                            className={`rounded px-1.5 py-0.5 italic ${
                              (activeSlotStyle?.italic !== undefined
                                ? activeSlotStyle.italic
                                : block.style?.italic)
                                ? 'bg-accent-primary text-white'
                                : 'bg-zinc-800 text-zinc-300 hover:text-white'
                            }`}
                          >
                            I
                          </button>
                          <button
                            type="button"
                            title="Done editing text (Esc)"
                            onClick={() => setActiveTextSlot(null)}
                            className="rounded p-0.5 text-zinc-400 hover:text-white"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        /* Floating label when hovered/selected */
                        <div
                          className={`pointer-events-none absolute -top-6 left-0 flex items-center gap-1.5 rounded bg-[#8B5CF6] px-1.5 py-0.5 text-[10px] font-medium text-white transition-opacity ${
                            isMultiSel ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                          }`}
                        >
                          <span>
                            {def?.label || block.type}
                            {block.type === 'section' && block.props?.sectionId
                              ? ` #${block.props.sectionId}`
                              : ''}
                          </span>
                          {f.locked && <Lock className="h-2.5 w-2.5" />}
                        </div>
                      )}

                      {/* Actual rendered element */}
                      <div
                        className={`flex min-h-[var(--bh)] w-auto flex-1 flex-col overflow-hidden ${getBlockSurfaceClass(
                          block,
                          theme,
                          { omitGridCols: true }
                        )}`}
                        style={getBlockInlineStyle(block)}
                      >
                        <BentoBlockContent
                          block={block}
                          portfolio={portfolio}
                          theme={theme}
                          isStudio
                          activeTextSlot={isSel ? activeTextSlot : null}
                        />
                      </div>

                      {/* 8 Figma Resize Handles */}
                      {isSel && !f.locked && (
                        <>
                          {RESIZE_HANDLES.map((h) => (
                            <div
                              key={h.id}
                              onPointerDown={(e) => startResize(e, block, h.id)}
                              style={{ cursor: h.cursor }}
                              className={`absolute z-40 h-3 w-3 rounded-sm border-2 border-[#8B5CF6] bg-white shadow ${h.pos}`}
                            />
                          ))}
                          <div className="pointer-events-none absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-[#8B5CF6] px-2 py-0.5 font-mono text-[10px] text-white">
                            {Math.round(f.w)} × {Math.round(f.h)}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })
              )}

              {/* Bottom Artboard Height Resize Handle */}
              <div
                onPointerDown={(e) => {
                  e.stopPropagation();
                  dragSessionRef.current = {
                    mode: 'artboard-height',
                    startClientX: e.clientX,
                    startClientY: e.clientY,
                    startHeight: canvasHeight,
                  };
                }}
                className="absolute -bottom-3 left-1/2 z-30 flex -translate-x-1/2 cursor-ns-resize items-center gap-1.5 rounded-full border border-zinc-700 bg-bg-card px-3 py-0.5 text-[10px] text-text-secondary shadow hover:border-accent-primary hover:text-text-primary"
              >
                Drag to resize page height ({canvasHeight}px)
              </div>
            </div>
          </div>
        </main>

        {interactionInfo && (
          <div className="pointer-events-none fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-full bg-accent-primary px-3 py-1 font-mono text-[11px] font-medium text-white shadow-xl">
            {interactionInfo}
          </div>
        )}

        {/* Right Floating Drawer: Design & Block Inspector */}
        {showDesignDrawer && (
          <aside className="absolute bottom-3 right-3 top-3 z-40 w-[348px] max-w-[calc(100vw-24px)] overflow-y-auto rounded-2xl border border-border-subtle bg-bg-secondary/95 p-3.5 shadow-2xl backdrop-blur-md">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-heading text-sm font-semibold text-text-primary">Design</h2>
              <button
                type="button"
                onClick={() => setShowDesignDrawer(false)}
                title="Close panel"
                className="rounded p-1 text-text-secondary hover:text-text-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

          {selectedBlock ? (
            <div className="space-y-4">
              {/* Figma Frame Coordinates (X, Y, W, H, Z) */}
              <div className="space-y-3 rounded-xl border border-border-subtle bg-bg-primary/60 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
                    Position & Size
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleBringFront(selectedBlock.id)}
                      title="Bring to Front"
                      className="rounded p-1 text-text-secondary hover:bg-bg-card hover:text-text-primary"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSendBack(selectedBlock.id)}
                      title="Send to Back"
                      className="rounded p-1 text-text-secondary hover:bg-bg-card hover:text-text-primary"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateBlockById(selectedBlock.id, (b) => ({
                          ...b,
                          frame: { ...b.frame, locked: !b.frame?.locked },
                        }))
                      }
                      title={selectedBlock.frame?.locked ? 'Unlock' : 'Lock'}
                      className="rounded p-1 text-text-secondary hover:bg-bg-card hover:text-text-primary"
                    >
                      {selectedBlock.frame?.locked ? (
                        <Lock className="h-3.5 w-3.5 text-amber-400" />
                      ) : (
                        <Unlock className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDuplicate(selectedBlock.id)}
                      title="Duplicate (Ctrl+D)"
                      className="rounded p-1 text-text-secondary hover:bg-bg-card hover:text-text-primary"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(selectedBlock.id)}
                      title="Delete"
                      className="rounded p-1 text-status-error hover:bg-status-error/15"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {[
                    { key: 'x', label: 'X', min: 0, max: CANVAS_WIDTH - MIN_W },
                    { key: 'y', label: 'Y', min: 0, max: 5800 },
                    { key: 'w', label: 'W', min: MIN_W, max: CANVAS_WIDTH },
                    { key: 'h', label: 'H', min: MIN_H, max: 3000 },
                  ].map((axis) => (
                    <label
                      key={axis.key}
                      className="flex min-w-0 items-center gap-2 rounded-lg border border-border-subtle bg-bg-secondary px-2.5 py-1.5 text-xs"
                    >
                      <span className="w-4 shrink-0 font-mono text-text-secondary">{axis.label}</span>
                      <input
                        type="number"
                        min={axis.min}
                        max={axis.max}
                        value={Math.round(selectedBlock.frame?.[axis.key] ?? 0)}
                        onChange={(e) => {
                          const val = clamp(Number(e.target.value) || 0, axis.min, axis.max);
                          updateBlockById(selectedBlock.id, (b) => ({
                            ...b,
                            frame: { ...b.frame, [axis.key]: val },
                          }));
                        }}
                        className="w-full min-w-0 bg-transparent font-mono text-text-primary focus:outline-none"
                      />
                    </label>
                  ))}
                </div>
              </div>

              <BlockInspector
                embedded
                block={selectedBlock}
                onChange={(updated) => updateBlockById(updated.id, updated)}
                allBlocks={normalizedBlocks}
                onChangeAllBlocks={commitBlocks}
                onSelectBlock={onSelectBlock}
                activeTextSlot={activeTextSlot}
                onSelectTextSlot={setActiveTextSlot}
              />
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-dashed border-border-subtle p-5 text-center text-xs text-text-secondary">
                Select any element on the artboard to inspect X/Y/W/H coordinates, layering, styles,
                and content.
              </div>
              <div className="space-y-3 rounded-xl border border-border-subtle bg-bg-primary/60 p-3 text-xs">
                <p className="font-semibold text-text-primary">Artboard Settings</p>
                <label className="flex items-center justify-between gap-2 text-text-secondary">
                  <span>Height (px)</span>
                  <input
                    type="number"
                    min={600}
                    max={6000}
                    step={50}
                    value={canvasHeight}
                    onChange={(e) =>
                      onChangeCanvasHeight(clamp(Number(e.target.value) || 1200, 600, 6000))
                    }
                    className="w-24 rounded border border-border-subtle bg-bg-secondary px-2 py-1 font-mono text-text-primary"
                  />
                </label>

                {onChangeCanvasBackgroundColor && (
                  <div className="space-y-2 border-t border-border-subtle/70 pt-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-text-secondary">Page Background</span>
                      {canvasBackgroundColor && (
                        <button
                          type="button"
                          onClick={() => onChangeCanvasBackgroundColor('')}
                          className="text-[11px] text-accent-violet hover:underline"
                        >
                          Reset
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {[
                        { label: 'Default', value: '' },
                        { label: 'White', value: '#ffffff' },
                        { label: 'Slate 50', value: '#f8fafc' },
                        { label: 'Obsidian', value: '#09090b' },
                        { label: 'Midnight', value: '#0f172a' },
                        { label: 'Indigo', value: '#1e1b4b' },
                        { label: 'Forest', value: '#042f2e' },
                      ].map((swatch) => {
                        const active = (canvasBackgroundColor || '') === swatch.value;
                        return (
                          <button
                            key={swatch.label}
                            type="button"
                            title={swatch.label}
                            onClick={() => onChangeCanvasBackgroundColor(swatch.value)}
                            className={`h-5 w-5 rounded-full border ${
                              active
                                ? 'scale-110 border-accent-violet ring-2 ring-accent-violet/40'
                                : 'border-border-subtle'
                            }`}
                            style={{
                              background:
                                swatch.value ||
                                'linear-gradient(135deg, #27272a 50%, #f4f4f5 50%)',
                            }}
                          />
                        );
                      })}
                      <input
                        type="color"
                        aria-label="Custom artboard background color"
                        value={canvasBackgroundColor || '#09090b'}
                        onChange={(e) => onChangeCanvasBackgroundColor(e.target.value)}
                        className="h-6 w-8 cursor-pointer rounded border border-border-subtle bg-transparent p-0.5"
                      />
                    </div>
                  </div>
                )}

                <p className="pt-1 text-[11px] text-text-secondary">
                  Shortcuts: Arrows nudge (`Shift` = 10px), `Ctrl+D` duplicate, `Ctrl+Z` undo,
                  `Del` remove.
                </p>
              </div>
            </div>
          )}
        </aside>
        )}
      </div>
    </div>
  );
}

export default FigmaCanvasStudio;
