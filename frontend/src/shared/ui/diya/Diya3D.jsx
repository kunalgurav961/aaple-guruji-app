import { useEffect, useRef, useState } from "react";
import { useTilt } from "../../depth.js";
import { logger } from "../../utils/logger.js";

/** Clay panati in 3D. `fallback` (a drawing) shows while it loads, and stays if the phone cannot draw 3D. */
const Diya3D = ({ fallback, className = "h-56" }) => {
  const box = useTilt();
  const canvas = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stop = new AbortController();
    const tilt = (name) => Number(box.current?.style.getPropertyValue(name)) || 0;
    // three.js is large, so it loads only where the panati is shown.
    import("./diyaScene.js")
      .then((m) => m.startDiya(canvas.current, () => ({ x: tilt("--tx"), y: tilt("--ty") }), stop.signal))
      .then((drawn) => drawn && setReady(true))
      .catch((e) => logger.warn("3D diya", e));
    return () => stop.abort();
  }, [box]);

  return (
    <div ref={box} className={`relative -mx-4 ${className}`}>
      <div className={`absolute inset-0 grid place-items-center transition-opacity duration-300 ${ready ? "opacity-0" : ""}`}>{fallback}</div>
      <canvas ref={canvas} aria-hidden="true" className={`absolute inset-0 size-full cursor-grab touch-pan-y transition-opacity duration-500 active:cursor-grabbing ${ready ? "" : "opacity-0"}`} />
    </div>
  );
};

export default Diya3D;
