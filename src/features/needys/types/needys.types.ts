export interface IApiDate {
  year: number;
  month: number;
  day: number;
  dayOfWeek: number;
}

export interface INeedy {
  needyId: number;
  chiledId: number;          // child (إملاء الباكيند)
  description_visit: string;
  visitDate: IApiDate | string | null;
  organizationId: string;
  seasonId: number;
}

export interface INeedyPayload {
  chiledId: number;
  description_visit: string;
  visitDate: IApiDate;
}