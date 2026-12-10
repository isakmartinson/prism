import { stationDirections } from "@/lib/stationMapping";
import type { RadioStation } from "@/lib/radio/types";

export const stations: RadioStation[] = stationDirections.map((direction) => ({
  id: direction.id,
  channel: direction.channel,
  name: direction.name,
  description: direction.description,
  originalName:
    direction.id === "positive-x"
      ? "Ambient Sleeping Pill"
      : direction.id === "negative-x"
        ? "a.m. ambient"
        : direction.id === "positive-y"
          ? "9128"
          : direction.id === "negative-y"
            ? "Ambient Modern"
            : direction.id === "positive-z"
              ? "Noctua FM"
              : "Planet Ambi HD",
  streamUrl:
    direction.id === "positive-x"
      ? "https://radio.stereoscenic.com/asp-h"
      : direction.id === "negative-x"
        ? "https://radio.stereoscenic.com/ama-h"
        : direction.id === "positive-y"
          ? "https://streams.radio.co/s0aa1e6f4a/listen"
          : direction.id === "negative-y"
            ? "https://radio.stereoscenic.com/mod-h"
            : direction.id === "positive-z"
              ? "https://puma.streemlion.com:2870/stream"
              : "https://planetambi.radioca.st/stream",
  websiteUrl:
    direction.id === "positive-x"
      ? "https://ambientsleepingpill.com/"
      : direction.id === "negative-x"
        ? "https://amambient.com/"
        : direction.id === "positive-y"
          ? "https://9128.live/"
          : direction.id === "negative-y"
            ? "https://ambientmodern.com/"
            : direction.id === "positive-z"
              ? "https://noctuafm.com/"
              : "https://www.planetambi.com/",
}));

export const stationsById = Object.fromEntries(
  stations.map((station) => [station.id, station]),
) as Record<RadioStation["id"], RadioStation>;
