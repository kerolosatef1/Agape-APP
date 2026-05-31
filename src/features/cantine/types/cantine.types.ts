export interface ICantine {
  canteenId: number;
  classId: number;
  nameVolunteer: string;
  description: string;
  total: number;
  remainingAmount: number;
  payAmount: number;
  date: string;
  organizationId: string;
  seasonId: number;
}

export interface ICantinePayload {
  classId: number;
  nameVolunteer: string;
  stockId: number;
  amount: number;
  payAmount: number;
  other?: string;
}