import { useEffect } from "react";

/** Keeps the phone's screen on during the puja, where the browser allows it. */
export function useScreenOn() {
  useEffect(() => {
    let lock = null;
    let left = false;
    const ask = async () => {
      if (document.visibilityState !== "visible") return;
      lock = await navigator.wakeLock?.request("screen").catch(() => null);
      if (left) lock?.release();
    };
    ask();
    document.addEventListener("visibilitychange", ask);
    return () => {
      left = true;
      document.removeEventListener("visibilitychange", ask);
      lock?.release();
    };
  }, []);
}
