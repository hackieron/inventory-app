/** The one part of react-dom the web maps use; its own types are not installed. */
declare module 'react-dom' {
  import type { ReactNode, ReactPortal } from 'react';

  export function createPortal(children: ReactNode, container: Element, key?: string | null): ReactPortal;
}
