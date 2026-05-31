import { api } from "@/shared/lib/axios/axios.instance";
import {
  IBudgetAdd, IAddBudgetPayload, IEditBudgetPayload,
  IBudgetWithdraw, IAddWithdrawPayload, IEditWithdrawPayload,
} from "../types/budget.types";

// ═══ Budget Add (إيرادات) ═══
export const getAllBudgets = async (): Promise<IBudgetAdd[]> => {
  const { data } = await api.get("/BudgetAdd/budgetAdds");
  return data;
};
export const addBudget = async (payload: IAddBudgetPayload) => {
  const { data } = await api.post("/BudgetAdd/addBudget", payload);
  return data;
};
export const editBudget = async (id: number, payload: IEditBudgetPayload) => {
  const { data } = await api.put(`/BudgetAdd/editBudgetAdd/${id}`, payload);
  return data;
};
export const deleteBudget = async (id: number) => {
  const { data } = await api.delete(`/BudgetAdd/deleteBudgetAdd/${id}`);
  return data;
};

// ═══ Budget Withdraw (مصروفات) ═══
export const getAllWithdraws = async (): Promise<IBudgetWithdraw[]> => {
  const { data } = await api.get("/BudgetWithdraw/budgetWithdraws");
  return data;
};
export const addWithdraw = async (payload: IAddWithdrawPayload) => {
  const { data } = await api.post("/BudgetWithdraw/addBudgetWithdraws", payload);
  return data;
};
export const editWithdraw = async (id: number, payload: IEditWithdrawPayload) => {
  const { data } = await api.put(`/BudgetWithdraw/editBudgetWithdraws/${id}`, payload);
  return data;
};
export const deleteWithdraw = async (id: number) => {
  const { data } = await api.delete(`/BudgetWithdraw/deleteBudgetWithdraws/${id}`);
  return data;
};