export interface IChurchFestival {
  churchFestivalId: number;
  churchFestivalName: string;
}

export interface IClassification {
  classificationFestivalFamilyId: number;
  classificationName: string;
}

export interface IFestivalFamily {
  festivalFamilyId: number;
  festivalFamilyName: string;
  churchFestivalId: number;
  classificationId: number;
  winStatus: number; // 0 = خاسر، 1 = فائز
}

export interface IFestivalUser {
  festivalUserId: number;
  userId: string;
  festivalFamilyId: number;
  isLead: boolean;
}

// ── Payloads ──
export interface IAddFestivalPayload {
  churchFestivalName: string;
}
export interface IAddClassificationPayload {
  classificationName: string;
}
export interface IAddFamilyPayload {
  churchFestivalId: number;
  classificationId: number;
  festivalFamilyName: string;
}

export type FestivalTab = "festivals" | "classifications" | "teams" | "members";