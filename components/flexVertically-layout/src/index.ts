type ComponentProps = Record<string, unknown>;

const DEFAULT_GAP = "0";
const DEFAULT_ALIGN_ITEMS = "stretch";

let mountedContainer: HTMLElement | null = null;
let ownedRoot: HTMLDivElement | null = null;

function stringProp(
  props: ComponentProps,
  key: string,
  fallback: string,
): string {
  return typeof props[key] === "string" ? props[key] : fallback;
}

function applyProps(props: ComponentProps = {}): void {
  if (ownedRoot === null) {
    return;
  }

  ownedRoot.style.gap = stringProp(props, "gap", DEFAULT_GAP);
  ownedRoot.style.alignItems = stringProp(
    props,
    "alignItems",
    DEFAULT_ALIGN_ITEMS,
  );
}

export function mount(
  container: HTMLElement,
  props: ComponentProps = {},
): void {
  unmount();

  const root = document.createElement("div");
  root.className = "campaign-flex-vertical";
  root.style.display = "flex";
  root.style.flexDirection = "column";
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
