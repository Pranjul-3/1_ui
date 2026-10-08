import { Component, type ErrorInfo, type ReactNode } from "react";
import { logger } from "@/shared/lib";
import { ErrorPage } from "./ErrorPage";

/**
 * Last line of defence around the whole app (providers, router, toasts): if anything throws while
 * rendering, the user sees the friendly full-screen page — never the technical error. The error itself is
 * logged for developers (`npm run dev` only).
 * React only supports error boundaries as class components.
 */
export class AppErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    logger.error(error, info.componentStack);
  }

  render() {
    return this.state.failed ? <ErrorPage fullScreen /> : this.props.children;
  }
}
