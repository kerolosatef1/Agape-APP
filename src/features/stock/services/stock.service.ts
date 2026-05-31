import { api } from "@/shared/lib/axios/axios.instance";
import { IStock, IStockPayload } from "../types/stock.types";

// GET /Stock/stocks
export const getAllStocks = async (): Promise<IStock[]> => {
  const { data } = await api.get("/Stock/stocks");
  return Array.isArray(data) ? data : [data].filter(Boolean);
};

// POST /Stock/addStock
export const addStock = async (payload: IStockPayload) => {
  const { data } = await api.post("/Stock/addStock", payload);
  return data;
};

// PUT /Stock/editStock?id=  (query param)
export const editStock = async (id: number, payload: IStockPayload) => {
  const { data } = await api.put(`/Stock/editStock?id=${id}`, payload);
  return data;
};

// DELETE /Stock/deleteStock?id=  (query param)
export const deleteStock = async (id: number) => {
  const { data } = await api.delete(`/Stock/deleteStock?id=${id}`);
  return data;
};

// PUT /Stock/increaseStock/:id/:amount
export const increaseStock = async (id: number, amount: number) => {
  const { data } = await api.put(`/Stock/increaseStock/${id}/${amount}`);
  return data;
};

// PUT /Stock/decreaseStock/:id/:amount
export const decreaseStock = async (id: number, amount: number) => {
  const { data } = await api.put(`/Stock/decreaseStock/${id}/${amount}`);
  return data;
};