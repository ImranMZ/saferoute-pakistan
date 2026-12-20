export type SyntheticMapRecord = {
  id: string;
  city_label: string;
  category: string;
  scenario: string;
  incident_date: string;
};

export type SyntheticMapRow = {
  scenario_id: string;
  latitude: number;
  longitude: number;
  time_window: string;
};

export type SyntheticMapPoint = {
  coordinates: [number, number];
  category: string;
  scenario: string;
  incidentDate: string;
  zone: string;
  timeWindow: string;
};

const TIME_WINDOW_LABELS: Record<string, string> = {
  morning: "Dawn",
  day: "Day",
  evening: "Dusk",
  night: "Night",
};

/**
 * Join synthetic map rows to their parent records in one place.
 * Callers must validate the source rows and their synthetic disclaimers first.
 */
export function mapSyntheticPoints<TRecord extends SyntheticMapRecord, TPoint extends SyntheticMapRow>(
  records: TRecord[],
  points: TPoint[],
  options: { zoneLabel?: string; stripPunjabContext?: boolean } = {},
): SyntheticMapPoint[] {
  const byId = new Map(records.map((record) => [record.id, record]));
  return points.flatMap((point) => {
    const record = byId.get(point.scenario_id);
    const timeWindow = TIME_WINDOW_LABELS[point.time_window];
    if (!record || !timeWindow) return [];
    const city = options.stripPunjabContext
      ? record.city_label.replace(" (synthetic demonstration context)", "")
      : record.city_label;
    return [{
      coordinates: [point.longitude, point.latitude] as [number, number],
      category: record.category,
      scenario: record.scenario,
      incidentDate: record.incident_date,
      zone: options.zoneLabel ?? city,
      timeWindow,
    }];
  });
}
