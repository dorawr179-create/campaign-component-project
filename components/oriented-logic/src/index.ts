type ComponentProps = Record<string, unknown>;

type Direction = "up" | "down" | "left" | "right";

const VALID_DIRECTIONS: readonly Direction[] = ["up", "down", "left", "right"];
const DEFAULT_DIRECTION: Direction = "up";

const DIRECTION_LABELS: Record<Direction, string> = {
  up: "↑ Up",
  down: "↓ Down",
  left: "← Left",
  right: "→ Right",
};

let mountedContainer: HTMLElement | null = null;
let ownedRoot: HTMLDivElement | null = null;

function normalizeDirection(value: unknown): Direction {
  return VALID_DIRECTIONS.includes(value as Direction)
    ? (value as Direction)
    : DEFAULT_DIRECTION;
}

function applyProps(props: ComponentProps = {}): void {
  if (ownedRoot === null) {
    return;
  }

  const direction = normalizeDirection(props.direction);
  ownedRoot.dataset.direction = direction;
  ownedRoot.textContent = DIRECTION_LABELS[direction];
}

export function mount(
  container: HTMLElement,
  props: ComponentProps = {},
): void {
  unmount();

  const root = document.createElement("div");
  root.className = "campaign-oriented-logic";
  container.append(root);

  mountedContainer = container;
  ownedRoot = root;
  applyProps(props);
}

export function update(props: ComponentProps = {}): void {
  applyProps(props);
}

export function unmount(): void {
  ownedRoot?.remove();
  ownedRoot = null;
  mountedContainer = null;
}
