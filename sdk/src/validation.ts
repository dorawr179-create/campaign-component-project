export interface PropertyError {
  path: string;
  message: string;
}

/** Convenience for component-authored validateProperties functions. */
export function ok(): PropertyError[] {
  return [];
}

export function error(path: string, message: string): PropertyError {
  return { path, message };
}
