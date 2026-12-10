"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AudioStatus, RadioStation } from "@/lib/radio/types";

type AudioState = {
  status: AudioStatus;
  volume: number;
  muted: boolean;
  error: string | null;
};

const initialState: AudioState = {
  status: "idle",
  volume: 0.72,
  muted: false,
  error: null,
};

export function useAudio(station: RadioStation) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stationIdRef = useRef<string | null>(null);
  const autoplayRef = useRef(true);
  const [state, setState] = useState<AudioState>(initialState);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "auto";
    audio.volume = initialState.volume;
    audioRef.current = audio;

    const handleLoadStart = () => setState((current) => ({ ...current, status: "loading", error: null }));
    const handlePlaying = () => setState((current) => ({ ...current, status: "playing", error: null }));
    const handlePause = () => setState((current) => ({ ...current, status: "paused" }));
    const handleError = () =>
      setState((current) => ({
        ...current,
        status: "error",
        error: "The station could not be played.",
      }));

    audio.addEventListener("loadstart", handleLoadStart);
    audio.addEventListener("playing", handlePlaying);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("error", handleError);

    return () => {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      audio.removeEventListener("loadstart", handleLoadStart);
      audio.removeEventListener("playing", handlePlaying);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("error", handleError);
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || station.id === stationIdRef.current) return;

    stationIdRef.current = station.id;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();

    setState((current) => ({
      ...current,
      status: station.streamUrl ? "idle" : "unavailable",
      error: station.streamUrl ? null : "This channel has no verified stream yet.",
    }));

    if (station.streamUrl) {
      audio.src = station.streamUrl;
      audio.load();
      if (autoplayRef.current) {
        void audio.play().catch(() => {
          setState((current) => ({
            ...current,
            status: "paused",
            error: "Playback will begin after the first interaction.",
          }));
        });
      }
    }
  }, [station]);

  const resumeOnInteraction = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !station.streamUrl) return;

    if (!audio.src || audio.src !== station.streamUrl) {
      audio.src = station.streamUrl;
      audio.load();
    }

    autoplayRef.current = true;
    void audio.play().catch(() => {
      setState((current) => ({
        ...current,
        status: "error",
        error: "Playback could not connect to this station.",
      }));
    });
  }, [station.streamUrl]);

  const togglePlayback = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !station.streamUrl) {
      setState((current) => ({
        ...current,
        status: "unavailable",
        error: "Playback will be enabled after the stream is verified.",
      }));
      return;
    }

    if (!audio.paused) {
      autoplayRef.current = false;
      audio.pause();
      return;
    }

    try {
      autoplayRef.current = true;
      await audio.play();
    } catch {
      setState((current) => ({
        ...current,
        status: "error",
        error: "Playback requires a user gesture or could not connect.",
      }));
    }
  }, [station.streamUrl]);

  const setVolume = useCallback((volume: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = volume === 0;
    setState((current) => ({ ...current, volume, muted: audio.muted }));
  }, []);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !audio.muted;
    setState((current) => ({ ...current, muted: audio.muted }));
  }, []);

  return {
    ...state,
    isPlaying: state.status === "playing",
    resumeOnInteraction,
    togglePlayback,
    setVolume,
    toggleMute,
  };
}
