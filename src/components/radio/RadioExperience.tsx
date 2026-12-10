"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { stations, stationsById } from "@/config/stations";
import { useAudio } from "@/hooks/useAudio";
import { stationDirections, type StationDirection } from "@/lib/stationMapping";
// import { RadioPlayer } from "@/components/radio/RadioPlayer";
import {
  SectionNavigation,
  type SectionId,
} from "@/components/radio/SectionNavigation";
import { SmoothScrollProvider } from "@/components/scroll/SmoothScrollProvider";
import { SectionSnapController } from "@/components/scroll/SectionSnapController";
import { LayoutGridOverlay } from "@/components/dev/LayoutGridOverlay";
import { AnimatedText } from "@/components/ui/AnimatedText";

const sectionClass =
  "relative isolate grid min-h-svh grid-cols-12 px-8 py-7 after:absolute after:bottom-5 after:left-8 after:right-8 after:h-px after:bg-[rgb(239_238_233_/_12%)] after:content-[''] max-[800px]:px-5 max-[800px]:py-[22px] max-[800px]:after:bottom-4 max-[800px]:after:left-5 max-[800px]:after:right-5";
const eyebrowClass =
  "font-mono text-[10px] font-medium uppercase leading-[1.4] tracking-[0.2em] text-muted";
const headingClass =
  "text-[clamp(28px,5vw,68px)] font-normal leading-[0.95] tracking-[-0.065em]";
const smallUpperClass =
  "font-mono text-[10px] font-medium uppercase leading-[1.4] tracking-[0.2em] text-muted";

const RadioScene = dynamic(() => import("@/components/three/RadioScene"), {
  ssr: false,
  loading: () => (
    <div className="font-mono grid h-full place-items-center px-8 text-center text-xs uppercase tracking-[0.12em] text-muted">
      Preparing the instrument
    </div>
  ),
});

function ExperienceContent() {
  const radioRef = useRef<HTMLElement>(null);
  const frequenciesRef = useRef<HTMLElement>(null);
  const aboutRef = useRef<HTMLElement>(null);
  const sectionRefs = useMemo(
    () => ({ radio: radioRef, frequencies: frequenciesRef, about: aboutRef }),
    [],
  );
  const [, setActiveSection] = useState<SectionId>("radio");
  const [, setPreviewStation] = useState<StationDirection>(
    stationDirections[0],
  );
  const [aboutVisible, setAboutVisible] = useState(false);
  const [frequenciesVisible, setFrequenciesVisible] = useState(false);
  const [stationSelectionKey, setStationSelectionKey] = useState(0);
  const [selectedStation, setSelectedStation] =
    useState<StationDirection | null>(null);
  const [testAnimationKey, setTestAnimationKey] = useState(0);
  const [settledStation, setSettledStation] = useState<StationDirection>(
    stationDirections[0],
  );
  const [requestedStation, setRequestedStation] = useState<
    StationDirection | undefined
  >();
  const activeStation = stationsById[settledStation.id];
  const highlightedStationId = requestedStation?.id ?? selectedStation?.id;
  const audio = useAudio(activeStation);

  useEffect(() => {
    if (selectedStation) return;

    const kickoff = window.setTimeout(() => {
      setTestAnimationKey(1);
    }, 0);
    const interval = window.setInterval(() => {
      setTestAnimationKey((key) => key + 1);
    }, 720);

    return () => {
      window.clearTimeout(kickoff);
      window.clearInterval(interval);
    };
  }, [selectedStation]);

  useEffect(() => {
    const section = aboutRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setAboutVisible(
          Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.35),
        );
      },
      { threshold: [0, 0.35] },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = frequenciesRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setFrequenciesVisible(
          Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.35),
        );
      },
      { threshold: [0, 0.35] },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const selectStation = useCallback(
    (station: RadioStationId) => {
      const direction = stationDirections.find(
        (item) => item.id === station.id,
      );
      if (!direction) return;
      audio.resumeOnInteraction();
      setRequestedStation(direction);
    },
    [audio],
  );

  const handleStationChange = useCallback((station: StationDirection) => {
    setSettledStation(station);
    setSelectedStation(station);
    setStationSelectionKey((key) => key + 1);
    setRequestedStation(undefined);
  }, []);

  const playerProps = {
    station: activeStation,
    status: audio.status,
    isPlaying: audio.isPlaying,
    volume: audio.volume,
    muted: audio.muted,
    error: audio.error,
    onTogglePlayback: audio.togglePlayback,
    onSetVolume: audio.setVolume,
    onToggleMute: audio.toggleMute,
  };

  return (
    <main
      className="relative isolate min-h-[300svh] bg-background"
      aria-label="PRISM ambient radio experience"
      onPointerDownCapture={audio.resumeOnInteraction}
      onKeyDownCapture={audio.resumeOnInteraction}
    >
      <LayoutGridOverlay />
      <SectionSnapController sectionRefs={sectionRefs} />
      <div
        className="pointer-events-none fixed inset-0 z-0 grid place-items-center"
        aria-hidden="true"
      >
        <div
          className="pointer-events-auto h-svh w-screen max-[800px]:h-[min(78vmin,520px)] max-[800px]:w-[min(78vmin,520px)]"
          aria-label="Interactive iridescent cube"
        >
          <RadioScene
            onPreviewChange={setPreviewStation}
            onStationChange={handleStationChange}
            onInteraction={audio.resumeOnInteraction}
            requestedStation={requestedStation}
          />
        </div>
      </div>

      <SectionNavigation
        sectionRefs={sectionRefs}
        onActiveChange={setActiveSection}
      />

      {/* <div className="fixed right-8 top-7 z-[4] border border-[rgb(239_238_233_/_16%)] bg-[rgb(9_10_13_/_84%)] p-[11px_14px] max-[800px]:left-5 max-[800px]:right-5 max-[800px]:top-5">
        <RadioPlayer {...playerProps} />
      </div> */}

      <div className="relative z-[1] pointer-events-none">
        <section
          ref={radioRef}
          className={sectionClass}
          aria-labelledby="radio-heading"
        >
          <header className="pointer-events-none absolute inset-x-8 top-7 grid grid-cols-12 items-start max-[800px]:inset-x-5 max-[800px]:top-[22px] max-[800px]:grid-cols-4">
            <p className="col-span-2 font-sans text-[12px] font-medium uppercase leading-[1.4] tracking-[0.38em] text-[#f3f1e9] max-[800px]:col-span-1">
              PRISM
            </p>
          </header>

          <div className="absolute inset-x-8 bottom-7 grid grid-cols-12 max-[800px]:inset-x-5 max-[800px]:bottom-[136px] max-[800px]:grid-cols-4">
            <div className="col-span-3 grid max-w-[240px] content-end gap-2 max-[800px]:col-span-3">
              <p className={eyebrowClass}>
                Channel {settledStation.channel} / 06
              </p>
              <AnimatedText
                as="h2"
                className={headingClass}
                animated
                duration={900}
                speed={60}
                triggerKey={selectedStation?.id ?? `test-${testAnimationKey}`}
              >
                {selectedStation?.name ?? "PRISM"}
              </AnimatedText>
              {/* <p>{activeStation.originalName}</p> */}
            </div>
          </div>

          <div className="pointer-events-none absolute inset-x-8 bottom-7 grid grid-cols-12 items-end gap-5 max-[800px]:inset-x-5 max-[800px]:bottom-[66px] max-[800px]:grid-cols-4 max-[800px]:gap-[10px]"></div>
        </section>

        <section
          ref={frequenciesRef}
          className={sectionClass}
          aria-labelledby="frequencies-heading"
        >
          <div className="absolute inset-x-8 top-7 grid grid-cols-12 max-[800px]:inset-x-5 max-[800px]:top-[22px] max-[800px]:grid-cols-4">
            <div className="col-start-1 col-end-6 w-[min(360px,32vw)] max-[800px]:col-span-4 max-[800px]:w-[min(100%,290px)]">
              <h2
                id="frequencies-heading"
                className={`${headingClass} transition-opacity duration-500 motion-reduce:transition-none ${frequenciesVisible ? "opacity-100" : "opacity-0"}`}
              >
                Frequencies
              </h2>
            </div>
          </div>
          <div className="absolute inset-x-8 top-[30%] bottom-7 grid grid-cols-12 max-[800px]:inset-x-5 max-[800px]:top-[30%] max-[800px]:bottom-7 max-[800px]:grid-cols-4">
            <div className="col-start-1 col-end-4 grid gap-[26px] max-[800px]:col-start-1 max-[800px]:col-end-5 max-[800px]:gap-5">
              {stations.slice(0, 3).map((station) => (
                <StationEntry
                  key={station.id}
                  station={station}
                  selected={station.id === selectedStation?.id}
                  highlighted={station.id === highlightedStationId}
                  visible={frequenciesVisible}
                  selectionKey={stationSelectionKey}
                  onSelect={selectStation}
                />
              ))}
            </div>
            <div className="col-start-9 col-end-13 grid gap-[26px] max-[800px]:col-start-1 max-[800px]:col-end-5 max-[800px]:gap-5 max-[800px]:pt-0">
              {stations.slice(3).map((station) => (
                <StationEntry
                  key={station.id}
                  station={station}
                  selected={station.id === selectedStation?.id}
                  highlighted={station.id === highlightedStationId}
                  visible={frequenciesVisible}
                  selectionKey={stationSelectionKey}
                  onSelect={selectStation}
                />
              ))}
            </div>
          </div>
        </section>

        <section
          ref={aboutRef}
          className={sectionClass}
          aria-labelledby="about-heading"
        >
          <div className="bottom-[14%] grid col-span-12 max-[800px]:grid-cols-4">
            <h2
              id="about-heading"
              className={`${headingClass} col-start-1 col-end-7 max-w-[480px] max-[800px]:col-start-1 max-[800px]:col-end-5 max-[800px]:max-w-[320px] transition-opacity duration-500 motion-reduce:transition-none ${aboutVisible ? "opacity-100" : "opacity-0"}`}
            >
              An instrument for ambient listening.
            </h2>
            <div className="col-start-7 col-end-10 grid max-w-[290px] gap-5 text-[16px] leading-[1.6] text-muted max-[800px]:col-start-2 max-[800px]:col-end-5">
              <p
                className={`transition-opacity duration-500 motion-reduce:transition-none ${aboutVisible ? "opacity-100" : "opacity-0"}`}
              >
                PRISM is an experimental interface for discovering and listening
                to ambient internet radio. A single physical form becomes a
                navigation system, with each orientation revealing a different
                sonic atmosphere.
              </p>
              <p
                className={`transition-opacity duration-500 motion-reduce:transition-none ${aboutVisible ? "opacity-100" : "opacity-0"}`}
              >
                The project explores the relationship between sound, material,
                movement and digital interaction. Rather than presenting music
                through conventional lists and menus, PRISM invites the listener
                to explore sound through a tactile, spatial experience.
              </p>
              <p
                className={`transition-opacity duration-500 motion-reduce:transition-none ${aboutVisible ? "opacity-100" : "opacity-0"}`}
              >
                An independent experiment in creative development, interaction
                design and ambient listening.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

type RadioStationId = (typeof stations)[number];

type StationEntryProps = {
  station: RadioStationId;
  selected: boolean;
  highlighted: boolean;
  visible: boolean;
  selectionKey: number;
  onSelect: (station: RadioStationId) => void;
};

function StationEntry({
  station,
  selected,
  highlighted,
  visible,
  selectionKey,
  onSelect,
}: StationEntryProps) {
  const available = Boolean(station.streamUrl);

  return (
    <article
      className={`group pointer-events-auto grid self-start gap-[7px] content-start border-l border-solid pl-[14px] transition-[opacity,border-color] duration-500 motion-reduce:transition-none hover:border-[rgb(239_238_233_/_45%)] ${visible ? "opacity-100" : "opacity-0"} ${highlighted ? "border-foreground" : "border-transparent"}`}
    >
      <button
        className="grid gap-[7px] border-0 bg-transparent p-0 text-left text-foreground transition-colors duration-300 group-hover:text-[#b8b8b2] disabled:cursor-not-allowed disabled:opacity-[0.62]"
        type="button"
        disabled={!available}
        onClick={() => onSelect(station)}
      >
        <span
          className={`${smallUpperClass} transition-colors duration-300 group-hover:text-[#6f6f6b]`}
        >
          {station.channel}
        </span>
        <strong className="font-sans text-[19px] font-normal tracking-[-0.035em]">
          <AnimatedText
            as="span"
            animated={selected}
            triggerKey={selected ? `${station.id}-${selectionKey}` : undefined}
          >
            {station.name}
          </AnimatedText>
        </strong>
        <small className=" text-[11px] leading-[1.4] text-muted transition-colors duration-300 group-hover:text-[#6f6f6b]">
          {station.description}
        </small>
      </button>
    </article>
  );
}

export function RadioExperience() {
  return (
    <SmoothScrollProvider>
      <ExperienceContent />
    </SmoothScrollProvider>
  );
}
