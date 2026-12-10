import type { StationDirection } from "@/lib/stationMapping";

export type AudioStatus = "idle" | "loading" | "playing" | "paused" | "error" | "unavailable";

export type RadioStation = {
  id: StationDirection["id"];
  channel: StationDirection["channel"];
  name: StationDirection["name"];
  description: StationDirection["description"];
  originalName: string;
  streamUrl: string | null;
  websiteUrl: string | null;
};
