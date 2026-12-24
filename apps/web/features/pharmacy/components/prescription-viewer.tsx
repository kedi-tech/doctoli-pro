'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import { Modal, Pressable, View } from '@/features/pharmacy/rn';
import { useSafeAreaInsets } from '@/features/pharmacy/rn';

import { Icon } from '@/features/pharmacy/components/ui/icon';
import { Text } from '@/features/pharmacy/components/ui/text';

const MIN_SCALE = 1;
const MAX_SCALE = 5;
const DOUBLE_TAP_SCALE = 2.5;
const BUTTON_STEP = 1.5;

/**
 * Full-screen prescription viewer: wheel or double-click to zoom, drag to move
 * around a zoomed page, and +/− buttons.
 *
 * Handwriting is the whole reason this exists: a thumbnail cannot be read, and
 * a pharmacist who cannot read the prescription cannot quote it.
 */
export function PrescriptionViewer({
  uris,
  index,
  onIndexChange,
  onClose,
}: {
  uris: readonly string[];
  /** Which page is open; `null` keeps the viewer closed. */
  index: number | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const open = index !== null;
  const uri = open ? uris[index] : undefined;

  return (
    <Modal visible={open} animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View className="flex-1" style={{ backgroundColor: '#000' }}>
        <View
          className="flex-row items-center justify-between gap-2 px-4 pb-2"
          style={{ paddingTop: insets.top + 8 }}>
          <Text className="text-white">
            Ordonnance{uris.length > 1 && index !== null ? ` — page ${index + 1}/${uris.length}` : ''}
          </Text>
          <ToolbarButton label="Fermer" icon={X} onPress={onClose} />
        </View>

        {/* Keyed by page so each page opens unzoomed. */}
        {uri ? <ZoomableImage key={uri} uri={uri} /> : null}

        {uris.length > 1 && index !== null ? (
          <View
            className="flex-row items-center justify-center gap-6 pt-2"
            style={{ paddingBottom: insets.bottom + 12 }}>
            <ToolbarButton
              label="Page précédente"
              icon={ChevronLeft}
              disabled={index === 0}
              onPress={() => onIndexChange(index - 1)}
            />
            <ToolbarButton
              label="Page suivante"
              icon={ChevronRight}
              disabled={index === uris.length - 1}
              onPress={() => onIndexChange(index + 1)}
            />
          </View>
        ) : (
          <View style={{ height: insets.bottom + 12 }} />
        )}
      </View>
    </Modal>
  );
}

function ZoomableImage({ uri }: { uri: string }) {
  const [view, setView] = useState({ scale: 1, x: 0, y: 0 });
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; startX: number; startY: number } | null>(null);
  const [dragging, setDragging] = useState(false);

  /** Keeps the page edge from being dragged past the edge of the frame. */
  const clamp = useCallback((scale: number, x: number, y: number) => {
    const w = box.current?.clientWidth ?? 0;
    const h = box.current?.clientHeight ?? 0;
    const maxX = (w * (scale - 1)) / 2;
    const maxY = (h * (scale - 1)) / 2;
    return { scale, x: Math.min(maxX, Math.max(-maxX, x)), y: Math.min(maxY, Math.max(-maxY, y)) };
  }, []);

  const zoomTo = useCallback(
    (s: number) => setView((v) => clamp(Math.min(MAX_SCALE, Math.max(MIN_SCALE, s)), v.x, v.y)),
    [clamp],
  );

  // Wheel zoom needs a non-passive listener to stop the page scrolling.
  useEffect(() => {
    const node = box.current;
    if (!node) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setView((v) => clamp(Math.min(MAX_SCALE, Math.max(MIN_SCALE, v.scale * (e.deltaY < 0 ? 1.15 : 1 / 1.15))), v.x, v.y));
    };
    node.addEventListener('wheel', onWheel, { passive: false });
    return () => node.removeEventListener('wheel', onWheel);
  }, [clamp]);

  return (
    <View className="flex-1">
      <div
        ref={box}
        className="relative flex-1 touch-none overflow-hidden select-none"
        style={{ cursor: view.scale > 1 ? (dragging ? 'grabbing' : 'grab') : 'zoom-in' }}
        onDoubleClick={() => (view.scale > 1 ? setView({ scale: 1, x: 0, y: 0 }) : zoomTo(DOUBLE_TAP_SCALE))}
        onPointerDown={(e) => {
          if (view.scale <= 1) return;
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
          drag.current = { x: view.x, y: view.y, startX: e.clientX, startY: e.clientY };
          setDragging(true);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          setView((v) => clamp(v.scale, d.x + e.clientX - d.startX, d.y + e.clientY - d.startY));
        }}
        onPointerUp={() => {
          drag.current = null;
          setDragging(false);
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- private prescription blob */}
        <img
          src={uri}
          alt="Ordonnance agrandie"
          draggable={false}
          className="absolute inset-0 h-full w-full object-contain transition-transform duration-150"
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
        />
      </div>

      <View className="flex-row items-center justify-center gap-4 pt-3">
        <ToolbarButton label="Dézoomer" icon={ZoomOut} onPress={() => zoomTo(view.scale / BUTTON_STEP)} />
        <ToolbarButton label="Taille d’origine" icon={RotateCcw} onPress={() => setView({ scale: 1, x: 0, y: 0 })} />
        <ToolbarButton label="Zoomer" icon={ZoomIn} onPress={() => zoomTo(view.scale * BUTTON_STEP)} />
      </View>
      <Text className="pt-2 text-center text-white/60" variant="small">
        Molette ou double-clic pour zoomer, glissez pour vous déplacer.
      </Text>
    </View>
  );
}

function ToolbarButton({
  label,
  icon,
  onPress,
  disabled,
}: {
  label: string;
  icon: typeof X;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={8}
      className={`h-12 w-12 items-center justify-center rounded-full bg-white/15 active:bg-white/25 ${disabled ? 'opacity-40' : ''}`}>
      <Icon as={icon} size={24} className="text-white" />
    </Pressable>
  );
}
