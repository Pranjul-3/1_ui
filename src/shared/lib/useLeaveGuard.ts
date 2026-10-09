import { useEffect, useRef } from "react";
import { useBlocker } from "react-router";

/**
 * Asks before leaving a page with unsaved work.
 * - Inside the app (sidebar, breadcrumb, browser back): the navigation is held while `blocked`; show a
 *   discard dialog and call `leave()` (go) or `stay()` (cancel it).
 * - Reload / closing the tab (`warnOnUnload`): the browser's own "Leave site?" prompt.
 * Call `allowLeave()` right before a navigation the page makes on purpose (after saving, after the user
 * already confirmed a discard) so it is not asked about.
 */
export function useLeaveGuard(when: boolean, { warnOnUnload = true } = {}) {
  const allowed = useRef(false);
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      when &&
      !allowed.current &&
      currentLocation.pathname !== nextLocation.pathname,
  );

  // Browser-level prompt (reload / close / typed URL) — a DOM listener, so an effect.
  useEffect(() => {
    if (!when || !warnOnUnload) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [when, warnOnUnload]);

  return {
    /** A navigation is waiting for the user's answer. */
    blocked: blocker.state === "blocked",
    /** Go on with the held navigation (the work is discarded). */
    leave: () => {
      if (blocker.state === "blocked") blocker.proceed();
    },
    /** Cancel the held navigation and stay on the page. */
    stay: () => {
      if (blocker.state === "blocked") blocker.reset();
    },
    /** The next navigation is intended (saved / already confirmed): let it through. */
    allowLeave: () => {
      allowed.current = true;
    },
  };
}
