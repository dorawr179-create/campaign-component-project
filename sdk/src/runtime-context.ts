import { createContext, createElement, useContext } from "react";
import type { ReactNode } from "react";

export type RuntimeMode = "runtime" | "preview";

export interface Identity {
  userId: string;
  displayName?: string;
}

export interface DrawInput {
  poolId: string;
  [key: string]: unknown;
}

export interface DrawResult {
  prizeId: number | null;
  [key: string]: unknown;
}

export interface NavigateTarget {
  type: "activity" | "external";
  target: string;
}

export interface TrackEvent {
  name: string;
  payload?: Record<string, unknown>;
}

export interface RuntimeServices {
  identity(): Promise<Identity>;
  lottery: { draw(input: DrawInput): Promise<DrawResult> };
  navigate(target: NavigateTarget): void;
  track(event: TrackEvent): void;
}

export interface RuntimeContextValue {
  mode: RuntimeMode;
  services: RuntimeServices;
  childInstanceIds: string[];
  renderChild(childInstanceId: string): ReactNode;
}

const RuntimeContext = createContext<RuntimeContextValue | null>(null);

export interface RuntimeContextProviderProps {
  value: RuntimeContextValue;
  children: ReactNode;
}

export function RuntimeContextProvider({
  value,
  children,
}: RuntimeContextProviderProps) {
  return createElement(RuntimeContext.Provider, { value }, children);
}

export function useRuntimeContext(): RuntimeContextValue {
  const context = useContext(RuntimeContext);
  if (context === null) {
    throw new Error(
      "useRuntimeContext must be used within a RuntimeContextProvider",
    );
  }
  return context;
}
