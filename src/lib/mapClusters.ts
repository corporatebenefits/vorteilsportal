import type { MapStage } from '../components/map/MapCanvas';

export interface PinPoint {
  id: string;
  /** Prozent der Kartenfläche */
  x: number;
  y: number;
}

export interface PinCluster {
  key: string;
  x: number;
  y: number;
  ids: string[];
}

/**
 * Fasst Pins zusammen, deren Chips sich auf der aktuellen Kartengröße überlappen würden
 * (Chip ca. 150 × 40 px). Mit mehr Zoom lösen sich Cluster auf.
 */
export function clusterPins(points: PinPoint[], stage: MapStage, box = { width: 150, height: 40 }): PinCluster[] {
  const clusters: (PinCluster & { px: number; py: number })[] = [];
  for (const point of [...points].sort((a, b) => a.y - b.y || a.x - b.x)) {
    const px = (point.x / 100) * stage.width;
    const py = (point.y / 100) * stage.height;
    const hit = clusters.find((cluster) => Math.abs(cluster.px - px) < box.width && Math.abs(cluster.py - py) < box.height);
    if (hit) {
      hit.ids.push(point.id);
      // Cluster-Mitte mitführen, damit der Chip zwischen den Filialen sitzt.
      hit.x = (hit.x * (hit.ids.length - 1) + point.x) / hit.ids.length;
      hit.y = (hit.y * (hit.ids.length - 1) + point.y) / hit.ids.length;
      hit.px = (hit.x / 100) * stage.width;
      hit.py = (hit.y / 100) * stage.height;
    } else {
      clusters.push({ key: point.id, x: point.x, y: point.y, ids: [point.id], px, py });
    }
  }
  return clusters.map(({ key, x, y, ids }) => ({ key: ids.length > 1 ? `cluster-${ids.join('-')}` : key, x, y, ids }));
}

/** Chips am Rand nicht abschneiden: links-, mittig- oder rechtsbündig am Punkt ausrichten. */
export function anchorFor(xPercent: number, stageWidth: number, half = 90): 'start' | 'center' | 'end' {
  const px = (xPercent / 100) * stageWidth;
  if (px < half) return 'start';
  if (px > stageWidth - half) return 'end';
  return 'center';
}
