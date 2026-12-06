export type Language = "tr" | "en";
export type Localized = Record<Language, string>;

export const districts = ["riverside", "central", "woodland"] as const;
export type District = (typeof districts)[number];

export interface Station {
  id: string;
  name: Localized;
  district: District;
  docks: number;
  days: readonly (readonly [departures: number, returns: number])[];
}
