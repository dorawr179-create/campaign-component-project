type ComponentProps = Record<string, unknown>;

const DEFAULT_BACKGROUND_COLOR = "transparent";
const DEFAULT_PADDING = "0";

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

  ownedRoot.style.backgroundColor = stringProp(
    props,
    "backgroundColor",
    DEFAULT_BACKGROUND_COLOR,
  );
  ownedRoot.style.padding = stringProp(props, "padding", DEFAULT_PADDING);
}

export function mount(
  container: HTMLElement,
  props: ComponentProps = {},
): void {
  unmount();

  const root = document.createElement("div");
  root.className = "campaign-page-container";

  const content = document.createElement("div");
  content.className = "campaign-page-container__content";
  root.append(content);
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
