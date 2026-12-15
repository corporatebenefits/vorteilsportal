import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface MapStage {
  /** Breite/Höhe der Kartenfläche in px (Bild auf `cover` skaliert × Zoom). */
  width: number;
  height: number;
}

export interface MapFocus {
  /** Punkt in Prozent der Kartenfläche, der in die Mitte rücken soll. */
  x: number;
  y: number;
  /** Wechselt der Schlüssel, wird erneut zentriert (auch auf denselben Punkt). */
  key: string | number;
}

interface MapCanvasProps {
  image: string;
  imageWidth: number;
  imageHeight: number;
  zoom: number;
  focus?: MapFocus | null;
  label: string;
  className?: string;
  /** Pins, Popups usw. — positioniert in Prozent (`left`/`top`) innerhalb der Kartenfläche. */
  children?: (stage: MapStage) => ReactNode;
  /** Bedienelemente über der Karte (bewegen sich nicht mit). */
  overlay?: ReactNode;
  /** Ziehen zum Verschieben (Standard an). */
  pannable?: boolean;
  /** Sichtbarer Ausschnitt in Prozent der Kartenfläche – bei jedem Verschieben, Zoomen und Größenwechsel. */
  onViewChange?: (view: MapView) => void;
}

export interface MapView {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

interface Offset {
  x: number;
  y: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * Statische Kartenfläche (Ausschnitt Berlin-Mitte aus OpenStreetMap): skaliert auf `cover`, lässt sich per Zeiger
 * verschieben und zoomen. Pins liegen in Prozentkoordinaten auf der Fläche und behalten ihre Größe.
 * (Im Prototyp ohne Kartendienst — die Live-Preview darf keine externen Kacheln laden.)
 */
export function MapCanvas({
  image,
  imageWidth,
  imageHeight,
  zoom,
  focus,
  label,
  className,
  children,
  overlay,
  pannable = true,
  onViewChange,
}: MapCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [offset, setOffset] = useState<Offset>({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; start: Offset; moved: boolean } | null>(null);
  const stageRef = useRef<MapStage>({ width: 0, height: 0 });

  const baseScale = size.width && size.height ? Math.max(size.width / imageWidth, size.height / imageHeight) : 0;
  const stage: MapStage = { width: imageWidth * baseScale * zoom, height: imageHeight * baseScale * zoom };

  const clampOffset = useCallback(
    (next: Offset, st: MapStage = stage): Offset => ({
      x: clamp(next.x, Math.min(0, size.width - st.width), 0),
      y: clamp(next.y, Math.min(0, size.height - st.height), 0),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- stage wird aus size/zoom abgeleitet
    [size.width, size.height, stage.width, stage.height]
  );

  /* Containergröße beobachten. */
  useLayoutEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const update = () => setSize({ width: element.clientWidth, height: element.clientHeight });
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  /* Beim Zoomen bleibt der Punkt in der Bildschirmmitte stehen. */
  useLayoutEffect(() => {
    const previous = stageRef.current;
    if (!stage.width || !stage.height) return;
    setOffset((current) => {
      if (!previous.width) {
        // Erster Aufbau: mittig.
        return clampOffset({ x: (size.width - stage.width) / 2, y: (size.height - stage.height) / 2 });
      }
      const cx = (size.width / 2 - current.x) / previous.width;
      const cy = (size.height / 2 - current.y) / previous.height;
      return clampOffset({ x: size.width / 2 - cx * stage.width, y: size.height / 2 - cy * stage.height });
    });
    stageRef.current = stage;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- nur auf Größen- und Zoomwechsel reagieren
  }, [stage.width, stage.height]);

  /* Auf einen Punkt zentrieren (Auswahl aus Liste, „Standort"). */
  useEffect(() => {
    if (!focus || !stage.width) return;
    setOffset(
      clampOffset({
        x: size.width / 2 - (focus.x / 100) * stage.width,
        y: size.height / 2 - (focus.y / 100) * stage.height,
      })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps -- nur bei neuem Fokus
  }, [focus?.key, stage.width > 0]);

  /* Sichtbaren Ausschnitt melden. */
  const viewChange = useRef(onViewChange);
  viewChange.current = onViewChange;
  useEffect(() => {
    if (!stage.width || !stage.height) return;
    viewChange.current?.({
      x0: (-offset.x / stage.width) * 100,
      y0: (-offset.y / stage.height) * 100,
      x1: ((size.width - offset.x) / stage.width) * 100,
      y1: ((size.height - offset.y) / stage.height) * 100,
    });
  }, [offset.x, offset.y, size.width, size.height, stage.width, stage.height]);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!pannable || event.button !== 0) return;
    if ((event.target as HTMLElement).closest('button, a, input, [data-map-interactive]')) return;
    drag.current = { x: event.clientX, y: event.clientY, start: offset, moved: false };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current) return;
    const dx = event.clientX - current.x;
    const dy = event.clientY - current.y;
    if (Math.abs(dx) + Math.abs(dy) > 3) current.moved = true;
    setOffset(clampOffset({ x: current.start.x + dx, y: current.start.y + dy }));
  };

  const endDrag = () => {
    drag.current = null;
  };

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={label}
      className={cn(
        // Helle Insel: Die Kartenkacheln sind hell – Pins, Cluster und Bedienknöpfe bleiben auch im Dark Design hell.
        'cb-light relative overflow-hidden bg-neutral-100 select-none',
        pannable && 'cursor-grab touch-none active:cursor-grabbing',
        className
      )}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      {stage.width > 0 ? (
        <div
          className="absolute left-0 top-0"
          style={{ width: stage.width, height: stage.height, transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }}
        >
          <img src={image} alt="" draggable={false} className="pointer-events-none absolute inset-0 h-full w-full" />
          {children?.(stage)}
        </div>
      ) : null}
      {overlay}
      <span className="pointer-events-none absolute bottom-space-4 left-space-4 rounded-4 bg-surface-glass px-space-4 cdx-type-body-caption text-text-primary">
        © OpenStreetMap-Mitwirkende
      </span>
    </div>
  );
}
