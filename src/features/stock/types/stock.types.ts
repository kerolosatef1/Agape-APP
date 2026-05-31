export interface IStock {
  stockId: number;
  itemName: string;
  price: number;
  availableAmount: number;
  organizationId: string;
  seasonId: number;
}

export interface IStockPayload {
  itemName: string;
  price: number;
  availableAmount: number;
}