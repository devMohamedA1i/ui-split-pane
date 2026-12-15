# ui-split-pane

Nested resizable split-pane layout state manager with min/max constraints, sibling-sum-preserving resize, and collapse/expand. A TypeScript package for design systems, layouts, charts, and UI interaction that runs locally, with a test suite designed to pass completely offline.

## Problem

IDE-style panes nest rows and columns with draggable dividers. This immutable state manager resizes siblings within min/max bounds and collapses leaves without corrupting totals.

## Quickstart

1. Install:

```bash
npm install
```

2. Use it:

```ts
import { leaf, split, resize } from 'ui-split-pane';

const tree = split('root', 'row', [leaf('left'), leaf('right')]);
const next = resize(tree, 'root', 0, 0.2);
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

Trees mix `leaf` and `split(row|col)` nodes. `resize` moves a divider between adjacent siblings, clamping to per-child mins/maxs while preserving their sum. `setCollapsed` shrinks a leaf to 2% and renormalizes its parent split.

## Usage

```ts
import { setCollapsed } from 'ui-split-pane';

const next = setCollapsed(tree, 'sidebar', true);
```

## License

Apache-2.0. See [LICENSE](LICENSE).
