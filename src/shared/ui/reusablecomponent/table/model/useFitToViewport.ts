import {
  useCallback,
  useLayoutEffect,
  useState,
  type DependencyList,
  type RefObject,
} from "react";
import { MIN_FIT_HEIGHT, VIEWPORT_BOTTOM_GAP } from "../config/constants";

/**
 * Max height for `targetRef` so it and `belowRef` fit in the viewport.
 * Returns `undefined` (no cap) when disabled or when less than `MIN_FIT_HEIGHT` is available.
 */
export function useFitToViewport(
  enabled: boolean,
  targetRef: RefObject<HTMLElement | null>,
  belowRef: RefObject<HTMLElement | null>,
  deps: DependencyList,
): number | undefined {
  const [maxHeight, setMaxHeight] = useState<number>();

  const measure = useCallback(() => {
    const target = targetRef.current;
    if (!enabled || !target) return setMaxHeight(undefined);

    const below = belowRef.current?.offsetHeight ?? 0;
    const available =
      window.innerHeight -
      target.getBoundingClientRect().top -
      below -
      VIEWPORT_BOTTOM_GAP;
    setMaxHeight(available > MIN_FIT_HEIGHT ? available : undefined);
  }, [enabled, targetRef, belowRef]);

  useLayoutEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [measure, ...deps]);

  return maxHeight;
}
