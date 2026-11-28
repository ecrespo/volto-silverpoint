// VOL-REQ-005: a spec drawn by its chart's @silverpoint/react component, loaded by slug, at the
// block's measured width. The first render (server and client alike) has no width, so they agree
// (VOL-REQ-006); the measured width arrives after hydration.
import React, { useEffect, useRef, useState } from 'react';
import { COMPONENTS } from '../../components.generated';

/** A ChartSpec as the component's props (the mapping the embed's renderer uses). */
export function specProps(
  spec: Record<string, unknown>,
): Record<string, unknown> {
  const {
    chart: _chart,
    data,
    props,
    ...look
  } = spec as {
    chart: string;
    data?: unknown;
    props?: Record<string, unknown>;
  } & Record<string, unknown>;
  return { ...(props ?? {}), ...(data === undefined ? {} : { data }), ...look };
}

export function useWidth(): [
  React.RefObject<HTMLDivElement>,
  number | undefined,
] {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number | undefined>(undefined);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(([entry]) => {
      const w = Math.floor(entry?.contentRect.width ?? 0);
      if (w > 0) setWidth(w);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

export default function ChartFrame({
  spec,
}: {
  readonly spec: Record<string, unknown> & { chart: string };
}): React.ReactElement | null {
  const Component = COMPONENTS[spec.chart];
  return Component ? <Component {...specProps(spec)} /> : null;
}
