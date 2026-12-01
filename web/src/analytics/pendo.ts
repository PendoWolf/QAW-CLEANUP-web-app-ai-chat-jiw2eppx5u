// Pendo Track Events. The Pendo agent attaches the visitor and account to every
// event, so the properties here only describe the event itself.
type TrackProperties = Record<string, string | number | boolean | string[]>;

declare global {
  interface Window {
    pendo?: {
      track?: (event: string, properties?: TrackProperties) => void;
    };
  }
}

/** Sends a Pendo Track Event. Does nothing if the Pendo agent isn't loaded, and never throws. */
export function trackEvent(event: string, properties: TrackProperties): void {
  try {
    window.pendo?.track?.(event, properties);
  } catch {
    // Tracking must never break the app.
  }
}

/** The HTTP status of a failed API call, or 0 when the request got no HTTP response. */
export function errorStatusOf(error: unknown): number {
  if (typeof error === "object" && error !== null && "status" in error && typeof error.status === "number") {
    return error.status;
  }
  return 0;
}
