import { useEffect, useState } from "react";
import { readJson, writeJson } from "../../shared/data/localStore.js";

const SIZES = [0.9, 1, 1.2, 1.4, 1.65];
const SIZE_KEY = "ag:devpuja-size";

/** Letter size for mantras and aartis, remembered on this device. */
export function useReadingSize() {
  const [step, setStep] = useState(() => readJson(SIZE_KEY, 1));
  useEffect(() => {
    document.documentElement.style.setProperty("--reading", SIZES[step] ?? 1);
    writeJson(SIZE_KEY, step);
  }, [step]);
  return { step, setStep, max: SIZES.length - 1 };
}
