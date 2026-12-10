import { Vector3 } from "three";

export const stationDirections = [
  {
    id: "positive-x",
    channel: "01",
    name: "DREAM",
    description: "Soft, dreamy ambient",
    normal: new Vector3(1, 0, 0),
  },
  {
    id: "negative-x",
    channel: "02",
    name: "DRIFT",
    description: "Experimental ambient and drone",
    normal: new Vector3(-1, 0, 0),
  },
  {
    id: "positive-y",
    channel: "03",
    name: "SPACE",
    description: "Deep atmospheric electronics",
    normal: new Vector3(0, 1, 0),
  },
  {
    id: "negative-y",
    channel: "04",
    name: "LIGHT",
    description: "Warm and light ambient",
    normal: new Vector3(0, -1, 0),
  },
  {
    id: "positive-z",
    channel: "05",
    name: "VOID",
    description: "Dark cinematic soundscapes",
    normal: new Vector3(0, 0, 1),
  },
  {
    id: "negative-z",
    channel: "06",
    name: "EARTH",
    description: "Environmental and organic soundscapes",
    normal: new Vector3(0, 0, -1),
  },
] as const;

export type StationDirection = (typeof stationDirections)[number];
