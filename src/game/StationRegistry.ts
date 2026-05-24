import stationsManifest from '../data/stations-manifest.json';

export interface StationDef {
  id: string;
  order: number;
  stationName: string;
  representativeName: string;
  eventName: string;
  eventId: string;
  portraitId: string;
  portraitPath: string;
  aliasPortraitOf: string | null;
  mapNodeId: string;
  sceneKey: string | null;
}

export const STATIONS: StationDef[] = stationsManifest.stations as StationDef[];

export function getStation(id: string): StationDef | undefined {
  return STATIONS.find((s) => s.id === id);
}

export function getStationByOrder(order: number): StationDef | undefined {
  return STATIONS.find((s) => s.order === order);
}
