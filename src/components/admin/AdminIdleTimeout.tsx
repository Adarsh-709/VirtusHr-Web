"use client";

import { useCallback, useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";

const IDLE_TIMEOUT_MS = 30 * 60 * 1000;
const ACTIVITY_THROTTLE_MS = 10 * 1000;

/**
 * Monitors dashboard interaction and automatically signs the admin out
 * to `/admin/login?reason=idle` after 30 minutes of inactivity.
 */
export default function AdminIdleTimeout() {
  const timerRef = useRef<number | null>(null);
  const lastActivityAtRef = useRef<number>(0);
  const lastThrottleAtRef = useRef<number>(0);
  const loggingOutRef = useRef<boolean>(false);

  const clearIdleTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const performIdleLogout = useCallback(async () => {
    if (loggingOutRef.current) return;
    loggingOutRef.current = true;
    clearIdleTimer();

    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch {
      // Redirect even if sign-out fails so protected UI is cleared immediately.
    } finally {
      window.location.replace("/admin/login?reason=idle");
    }
  }, [clearIdleTimer]);

  const scheduleIdleTimer = useCallback(() => {
    clearIdleTimer();
    timerRef.current = window.setTimeout(() => {
      void performIdleLogout();
    }, IDLE_TIMEOUT_MS);
  }, [clearIdleTimer, performIdleLogout]);

  useEffect(() => {
    const now = Date.now();
    lastActivityAtRef.current = now;
    lastThrottleAtRef.current = now;
    scheduleIdleTimer();

    const handleActivity = () => {
      if (loggingOutRef.current) return;

      const currentTime = Date.now();
      if (currentTime - lastActivityAtRef.current >= IDLE_TIMEOUT_MS) {
        void performIdleLogout();
        return;
      }

      if (currentTime - lastThrottleAtRef.current < ACTIVITY_THROTTLE_MS) {
        return;
      }

      lastActivityAtRef.current = currentTime;
      lastThrottleAtRef.current = currentTime;
      scheduleIdleTimer();
    };

    const handleVisibilityChange = () => {
      if (
        document.visibilityState === "visible" &&
        !loggingOutRef.current &&
        Date.now() - lastActivityAtRef.current >= IDLE_TIMEOUT_MS
      ) {
        void performIdleLogout();
      }
    };

    const activityEvents: ReadonlyArray<keyof WindowEventMap> = [
      "mousemove",
      "mousedown",
      "keydown",
      "touchstart",
    ];

    for (const eventName of activityEvents) {
      window.addEventListener(eventName, handleActivity, { passive: true });
    }
    window.addEventListener("scroll", handleActivity, {
      passive: true,
      capture: true,
    });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearIdleTimer();
      for (const eventName of activityEvents) {
        window.removeEventListener(eventName, handleActivity);
      }
      window.removeEventListener("scroll", handleActivity, { capture: true });
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [clearIdleTimer, performIdleLogout, scheduleIdleTimer]);

  return null;
}
