"use client";

import type { AudioStatus, RadioStation } from "@/lib/radio/types";

type RadioPlayerProps = {
  station: RadioStation;
  status: AudioStatus;
  isPlaying: boolean;
  volume: number;
  muted: boolean;
  error: string | null;
  onTogglePlayback: () => void;
  onSetVolume: (volume: number) => void;
  onToggleMute: () => void;
};

export function RadioPlayer({
  isPlaying,
  volume,
  muted,
  onTogglePlayback,
  onSetVolume,
  onToggleMute,
}: RadioPlayerProps) {
  return (
    <section
      className="font-mono grid grid-cols-[auto_auto_minmax(48px,72px)_minmax(0,1fr)] items-center gap-[14px]"
      aria-label="Radio playback"
    >
      <button
        className="border-0 bg-transparent p-0 text-[10px] uppercase tracking-[0.16em] text-foreground"
        type="button"
        onClick={onTogglePlayback}
        aria-label={isPlaying ? "Pause radio" : "Play radio"}
      >
        {isPlaying ? "Pause" : "Play"}
      </button>
      <button
        className="border-0 bg-transparent p-0 text-[10px] uppercase tracking-[0.16em] text-muted"
        type="button"
        onClick={onToggleMute}
        aria-label={muted ? "Unmute radio" : "Mute radio"}
      >
        {muted ? "Muted" : "Sound"}
      </button>
      <label className="grid">
        <span className="sr-only">Volume</span>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={muted ? 0 : volume}
          onChange={(event) => onSetVolume(Number(event.target.value))}
          aria-label="Volume"
        />
      </label>
    </section>
  );
}
