import { describe, expect, it } from 'vitest';
import { findSplit, flattenLeaves, leaf, resize, setCollapsed, split } from '../src/splitPane';
import type { PaneNode } from '../src/splitPane';

function tree(): PaneNode {
  return split('root', 'row', [
    leaf('left', 1),
    split('inner', 'col', [leaf('top', 1), leaf('bottom', 1)]),
  ]);
}

describe('split pane state', () => {
  it('resizes siblings preserving total and respecting mins', () => {
    const resized = resize(tree(), 'root', 0, 0.3);
    const root = findSplit(resized, 'root')!;
    expect(root.sizes[0]).toBeCloseTo(0.8);
    expect(root.sizes[1]).toBeCloseTo(0.2);
    const clamped = resize(tree(), 'root', 0, 10);
    expect(findSplit(clamped, 'root')!.sizes[0]).toBeLessThanOrEqual(0.95);
  });

  it('collapses a leaf and finds nested splits', () => {
    const collapsed = setCollapsed(tree(), 'left', true);
    const root = findSplit(collapsed, 'root')!;
    expect(root.sizes[0]).toBeLessThan(0.1);
    expect(flattenLeaves(collapsed)).toEqual(['left', 'top', 'bottom']);
    expect(findSplit(collapsed, 'inner')?.type).toBe('col');
  });
});
