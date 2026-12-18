export type RouteMode = "driving" | "walking" | "cycling";

export type RouteOption = {
  distance: number;
  duration: number;
  geometry: {
    type: "LineString";
    coordinates: [number, number][];
  };
};

export type RoutePlace = {
  label: string;
  coordinates: [longitude: number, latitude: number];
};
