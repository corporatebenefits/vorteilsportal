import { describe, expect, it } from 'vitest';
import { anchorFor, clusterPins } from './mapClusters';

const points = [
  { id: 'a', x: 50, y: 50 },
  { id: 'b', x: 52, y: 51 },
  { id: 'c', x: 10, y: 90 },
];

describe('clusterPins', () => {
  it('fasst überlappende Pins zusammen', () => {
    const clusters = clusterPins(points, { width: 400, height: 760 });
    expect(clusters).toHaveLength(2);
    expect(clusters.find((cluster) => cluster.ids.length === 2)?.ids.sort()).toEqual(['a', 'b']);
  });

  it('löst Cluster bei größerer Kartenfläche auf', () => {
    const clusters = clusterPins([{ id: 'a', x: 20, y: 50 }, { id: 'b', x: 40, y: 50 }], { width: 1200, height: 2000 });
    expect(clusters).toHaveLength(2);
  });
});

describe('anchorFor', () => {
  it('richtet Chips am Rand nach innen aus', () => {
    expect(anchorFor(2, 400)).toBe('start');
    expect(anchorFor(50, 400)).toBe('center');
    expect(anchorFor(98, 400)).toBe('end');
  });
});
