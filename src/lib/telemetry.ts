'use client';

type VitalWindow = Window & {
  vital?: {
    track?: (event: string, path?: string, subject?: string) => void;
  };
  rsioAds?: {
    track?: (event: string, params?: Record<string, unknown>) => void;
  };
};

export function trackVital(event: string, path?: string): void {
  if (typeof window === 'undefined') return;
  try {
    (window as VitalWindow).vital?.track?.(event, path);
  } catch {
    // Non-blocking telemetry
  }
}

export function trackCapi(event: string, params?: Record<string, unknown>): void {
  if (typeof window === 'undefined') return;
  try {
    (window as VitalWindow).rsioAds?.track?.(event, params);
  } catch {
    // Non-blocking telemetry
  }
}
