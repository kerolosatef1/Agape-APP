export interface IReceive {
  recieveId: number;
  classId: number;
  moneyAmount: number;
  recieveFrom: string;
  description: string;
  date: string;
  seasonId: number;
  organizationId: string;
}

export interface IReceivePayload {
  classId: number;
  moneyAmount: number;
  recieveFrom: string;
  description: string;
}