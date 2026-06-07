type ComponentProps = Record<string, unknown>;

const FULL_TURN_DEGREES = 360;

let mountedContainer: HTMLElement | null = null;
let ownedRoot: HTMLDivElement | null = null;
let wheelElement: HTMLDivElement | null = null;
let buttonElement: HTMLButtonElement | null = null;
let clickHandler: (() => void) | null = null;

let labels: string[] = [];
let selectedIndex = 0;

function normalizeLabels(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((label): label is string => typeof label === "string");
}

function normalizeSelectedIndex(value: unknown, length: number): number {
  if (length === 0) {
    return 0;
  }
  if (typeof value !== "number" || !Number.isInteger(value)) {
    return 0;
  }
  // Clamp into range deterministically.
  return Math.min(Math.max(value, 0), length - 1);
}

function renderLabels(): void {
  if (wheelElement === null) {
    return;
  }
  wheelElement.replaceChildren();
  for (const label of labels) {
    const segment = document.createElement("div");
    segment.className = "campaign-spin-wheel__segment";
    segment.textContent = label;
    wheelElement.append(segment);
  }
}

function rotateToSelected(): void {
  if (wheelElement === null || labels.length === 0) {
    return;
  }
  const segmentAngle = FULL_TURN_DEGREES / labels.length;
  // Deterministic: a fixed angle derived solely from selectedIndex.
  const rotation = -(selectedIndex * segmentAngle);
  wheelElement.style.transform = `rotate(${rotation}deg)`;
  wheelElement.dataset.selectedIndex = String(selectedIndex);
}

function applyProps(props: ComponentProps = {}): void {
  if (ownedRoot === null) {
    return;
  }
  labels = normalizeLabels(props.labels);
  selectedIndex = normalizeSelectedIndex(props.selectedIndex, labels.length);
  renderLabels();
  rotateToSelected();
}

export function mount(
  container: HTMLElement,
  props: ComponentProps = {},
): void {
  unmount();

  const root = document.createElement("div");
  root.className = "campaign-spin-wheel";

  const wheel = document.createElement("div");
  wheel.className = "campaign-spin-wheel__wheel";

  const button = document.createElement("button");
  button.type = "button";
  button.className = "campaign-spin-wheel__button";
  button.textContent = "Spin";

  clickHandler = () => {
    rotateToSelected();
  };
  button.addEventListener("click", clickHandler);

  root.append(wheel, button);
  container.append(root);

  mountedContainer = container;
  ownedRoot = root;
  wheelElement = wheel;
  buttonElement = button;
  applyProps(props);
}

export function update(props: ComponentProps = {}): void {
  applyProps(props);
}

export function unmount(): void {
  if (buttonElement !== null && clickHandler !== null) {
    buttonElement.removeEventListener("click", clickHandler);
  }
  ownedRoot?.remove();
  ownedRoot = null;
  wheelElement = null;
  buttonElement = null;
  clickHandler = null;
  mountedContainer = null;
  labels = [];
  selectedIndex = 0;
}
