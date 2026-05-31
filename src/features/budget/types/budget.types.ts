export interface IBudgetAdd {
  budgetAddId: number;
  organizationId: string;
  adminName: string;
  volunteerName: string;
  description: string;
  moneyAdd: number;
  date: string;
  seasonId: number;
}

export interface IAddBudgetPayload {
  volunteerName: string;
  description: string;
  moneyAdd: number;
}
export interface IEditBudgetPayload extends IAddBudgetPayload {}

export interface IBudgetWithdraw {
  budgetWithdrawId: number;
  organizationId: string;
  adminName: string;
  volunteerName: string;
  description: string;
  withdraw: number;
  classId: number;
  date: string;
  seasonId: number;
}

export interface IAddWithdrawPayload {
  volunteerName: string;
  description: string;
  withdraw: number;
  classId: number;
}
export interface IEditWithdrawPayload extends IAddWithdrawPayload {}