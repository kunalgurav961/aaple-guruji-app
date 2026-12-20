import { useEffect, useRef, useState } from "react";
import { Pause, Play, Repeat, RotateCcw, RotateCw } from "lucide-react";
import { env } from "../../config/env.js";

const clock = (s) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00");

/** Plays one recording. Stops when the person leaves the aarti. */
const AartiPlayer = ({ file, title }) => {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(0);
  const [again, setAgain] = useState(false);
  const [failed, setFailed] = useState(false);

  // Removing the element does not stop the sound everywhere.
  useEffect(() => {
    const audio = ref.current;
    return () => audio.pause();
  }, []);

  const toggle = () => {
    const audio = ref.current;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    if (failed) audio.load();
    setFailed(false);
    audio.play().catch((e) => setFailed(e.name !== "AbortError"));
  };
  const seek = (to) => {
    ref.current.currentTime = Math.min(Math.max(to, 0), length);
    setTime(ref.current.currentTime);
  };

  return (
    <section aria-label={`${title}, audio`} className="card p-4">
      <audio ref={ref} src={`${env.API_URL}/audio/${file}`} preload="metadata" loop={again}
        onLoadedMetadata={(e) => setLength(e.target.duration)} onTimeUpdate={(e) => setTime(e.target.currentTime)}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setFailed(true)} />
      <div className="grid grid-cols-[1fr_auto_auto_auto_1fr] items-center gap-3">
        <button type="button" aria-pressed={again} aria-label="पुन्हा पुन्हा वाजवा" onClick={() => setAgain(!again)} className={`grid size-12 place-items-center rounded-full press ${again ? "well text-accent" : "text-ash"}`}><Repeat size={21} /></button>
        <button type="button" aria-label="10 सेकंद मागे" onClick={() => seek(time - 10)} className="grid size-12 place-items-center rounded-full knob press"><RotateCcw size={22} /></button>
        <button type="button" aria-label={playing ? "थांबवा" : "आरती ऐका"} onClick={toggle} className="grid size-16 place-items-center rounded-full orb press">{playing ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" className="translate-x-0.5" />}</button>
        <button type="button" aria-label="10 सेकंद पुढे" onClick={() => seek(time + 10)} className="grid size-12 place-items-center rounded-full knob press"><RotateCw size={22} /></button>
      </div>
      <div className="mt-4 flex items-center gap-3 text-sm text-ash tabular-nums">
        <span>{clock(time)}</span>
        <input type="range" min={0} max={length || 1} step={1} value={time} disabled={!length} aria-label="आरतीतील जागा" aria-valuetext={clock(time)} onChange={(e) => seek(Number(e.target.value))} className="h-11 min-w-0 flex-1 accent-gold" />
        <span>{clock(length)}</span>
      </div>
      {failed && <p role="alert" className="mt-1 text-center text-sm">Audio वाजला नाही. इंटरनेट तपासा आणि पुन्हा दाबा.</p>}
    </section>
  );
};

export default AartiPlayer;
