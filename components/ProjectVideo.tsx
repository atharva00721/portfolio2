"use client";

import { useEffect, useRef, useState } from "react";
import { Maximize, Minimize, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";

interface ProjectVideoProps {
  src: string;
  poster?: string;
  title: string;
}

function clock(seconds: number) {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

const cell =
  "flex h-11 w-11 shrink-0 items-center justify-center text-ink-soft transition-colors hover:bg-muted hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-highlight";

/** Video with controls in a ruled bar under the picture, so nothing covers the film. */
export default function ProjectVideo({ src, poster, title }: ProjectVideoProps) {
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [ended, setEnded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    // Metadata can arrive before hydration, in which case the event has already fired.
    const el = video.current;
    if (el && el.readyState >= 1) setDuration(el.duration);
    const onChange = () => setFullscreen(document.fullscreenElement === frame.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  // timeupdate only fires about four times a second; follow frames so the line moves smoothly.
  useEffect(() => {
    if (!playing) return;
    let id = requestAnimationFrame(function tick() {
      if (video.current) setTime(video.current.currentTime);
      id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [playing]);

  const toggle = () => {
    const el = video.current;
    if (!el) return;
    if (el.paused) el.play().catch(() => setPlaying(false));
    else el.pause();
  };

  const seek = (to: number) => {
    const el = video.current;
    if (!el) return;
    el.currentTime = to;
    setTime(to);
    setEnded(false);
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (frame.current?.requestFullscreen) {
      frame.current.requestFullscreen().catch(() => {});
    } else {
      // iPhone Safari can only put the video element itself in fullscreen.
      (video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null)?.webkitEnterFullscreen?.();
    }
  };

  const progress = duration ? Math.min(100, (time / duration) * 100) : 0;
  const PlayIcon = ended ? RotateCcw : playing ? Pause : Play;
  const playLabel = ended ? "Replay" : playing ? "Pause" : "Play";

  return (
    <div
      ref={frame}
      role="group"
      aria-label={`${title} video player`}
      className={fullscreen ? "flex h-full w-full flex-col bg-paper" : "overflow-hidden rounded-sm border"}
    >
      <div className={`relative ${fullscreen ? "min-h-0 flex-1 bg-black" : ""}`}>
        <video
          ref={video}
          src={src}
          poster={poster}
          preload="metadata"
          playsInline
          aria-label={`${title} video`}
          onClick={toggle}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onPlay={() => { setPlaying(true); setStarted(true); setEnded(false); }}
          onPause={() => setPlaying(false)}
          onEnded={() => { setPlaying(false); setEnded(true); }}
          onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
          className={`block w-full cursor-pointer ${fullscreen ? "h-full object-contain" : "h-auto"}`}
        />
        {!started && (
          <button
            type="button"
            onClick={toggle}
            className="absolute bottom-0 left-0 flex items-center gap-3 bg-ink px-5 py-3 text-sm font-bold uppercase tracking-wider text-paper transition-[padding] hover:pr-7 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-highlight"
          >
            <Play size={14} fill="currentColor" aria-hidden="true" /> Watch
          </button>
        )}
      </div>

      <div className="flex items-stretch divide-x border-t bg-paper">
        <button type="button" onClick={toggle} aria-label={playLabel} className={cell}>
          <PlayIcon size={15} aria-hidden="true" />
        </button>
        <div className="group relative flex min-w-0 flex-1 items-center px-4">
          <div className="relative h-px w-full bg-ink-muted/40">
            <div className="absolute left-0 top-1/2 h-0.5 -translate-y-1/2 bg-ink" style={{ width: `${progress}%` }} />
            <div
              className="absolute top-1/2 h-3 w-0.5 -translate-x-1/2 -translate-y-1/2 bg-highlight transition-[height] group-hover:h-5"
              style={{ left: `${progress}%` }}
            />
          </div>
          <input
            type="range"
            min={0}
            max={duration || 1}
            step={0.1}
            value={Math.min(time, duration || 1)}
            disabled={!duration}
            onChange={(e) => seek(Number(e.target.value))}
            onKeyDown={(e) => {
              const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
              if (!step) return;
              e.preventDefault();
              seek(Math.min(duration, Math.max(0, time + step)));
            }}
            aria-label="Seek"
            aria-valuetext={`${clock(time)} of ${clock(duration)}`}
            className="peer absolute inset-y-0 left-4 w-[calc(100%-2rem)] cursor-pointer appearance-none opacity-0 [&::-moz-range-thumb]:w-px [&::-webkit-slider-thumb]:w-px [&::-webkit-slider-thumb]:appearance-none"
          />
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 peer-focus-visible:outline-2 peer-focus-visible:-outline-offset-2 peer-focus-visible:outline-highlight" />
        </div>
        <p className="flex shrink-0 items-center px-3 font-mono text-xs tabular-nums text-ink-muted sm:px-4">
          <span className="text-ink">{clock(time)}</span>
          <span className="hidden sm:inline">&nbsp;/&nbsp;{duration ? clock(duration) : "–:––"}</span>
        </p>
        <button
          type="button"
          onClick={() => { if (video.current) video.current.muted = !video.current.muted; }}
          aria-label={muted ? "Unmute" : "Mute"}
          className={cell}
        >
          {muted ? <VolumeX size={15} aria-hidden="true" /> : <Volume2 size={15} aria-hidden="true" />}
        </button>
        <button type="button" onClick={toggleFullscreen} aria-label={fullscreen ? "Exit full screen" : "Full screen"} className={cell}>
          {fullscreen ? <Minimize size={15} aria-hidden="true" /> : <Maximize size={15} aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}
