export interface PaneLeaf {
  id: string;
  type: 'leaf';
  size?: number;
  min?: number;
  max?: number;
  collapsed?: boolean;
}

export interface PaneSplit {
  id: string;
  type: 'row' | 'col';
  sizes: number[];
  children: PaneNode[];
  mins?: number[];
  maxs?: number[];
}

export type PaneNode = PaneLeaf | PaneSplit;

export function leaf(id: string, size = 1, opts: Partial<PaneLeaf> = {}): PaneLeaf {
  return { id, type: 'leaf', size, ...opts };
}

export function split(id: string, type: 'row' | 'col', children: PaneNode[]): PaneSplit {
  const rawSizes = children.map((c) => (c.type === 'leaf' ? (c.size ?? 1) : 1));
  const total = rawSizes.reduce((a, b) => a + b, 0) || 1;
  return {
    id,
    type,
    children,
    sizes: rawSizes.map((s) => s / total),
    mins: children.map(() => 0.05),
    maxs: children.map(() => 0.95),
  };
}

function cloneNode(node: PaneNode): PaneNode {
  if (node.type === 'leaf') return { ...node };
  return {
    ...node,
    sizes: [...node.sizes],
    mins: node.mins ? [...node.mins] : undefined,
    maxs: node.maxs ? [...node.maxs] : undefined,
    children: node.children.map(cloneNode) as PaneNode[],
  };
}

export function findSplit(root: PaneNode, id: string): PaneSplit | null {
  if (root.type === 'leaf') return null;
  if (root.id === id) return root;
  for (const child of root.children) {
    const found = findSplit(child, id);
    if (found) return found;
  }
  return null;
}

export function resize(root: PaneNode, splitId: string, index: number, delta: number): PaneNode {
  const tree = cloneNode(root);
  const target = findSplit(tree, splitId);
  if (!target) throw new Error(`split not found: ${splitId}`);
  if (index < 0 || index >= target.sizes.length - 1) {
    throw new Error(`resize index out of range: ${index}`);
  }
  const mins = target.mins ?? target.sizes.map(() => 0);
  const maxs = target.maxs ?? target.sizes.map(() => 1);
  const current = target.sizes[index]!;
  const currentNext = target.sizes[index + 1]!;
  const total = current + currentNext;
  let next = current + delta;
  next = Math.max(mins[index]!, Math.min(maxs[index]!, next));
  next = Math.min(next, total - mins[index + 1]!);
  next = Math.max(next, total - maxs[index + 1]!);
  target.sizes[index] = next;
  target.sizes[index + 1] = total - next;
  return tree;
}

export function setCollapsed(root: PaneNode, leafId: string, collapsed: boolean): PaneNode {
  const tree = cloneNode(root);
  const visit = (node: PaneNode): void => {
    if (node.type === 'leaf') {
      if (node.id === leafId) {
        if (collapsed) {
          node.size = node.size ?? 1;
          node.collapsed = true;
        } else {
          node.collapsed = false;
        }
      }
      return;
    }
    node.children.forEach(visit);
  };
  visit(tree);
  const apply = (node: PaneNode): void => {
    if (node.type === 'leaf') return;
    node.children.forEach(apply);
    node.sizes = node.children.map((child) => {
      if (child.type === 'leaf' && child.collapsed) return 0.02;
      return child.type === 'leaf' ? (child.size ?? 1) : 1;
    });
    const sum = node.sizes.reduce((a, b) => a + b, 0) || 1;
    node.sizes = node.sizes.map((s) => s / sum);
  };
  apply(tree);
  return tree;
}

export function flattenLeaves(root: PaneNode): string[] {
  if (root.type === 'leaf') return [root.id];
  return root.children.flatMap(flattenLeaves);
}
