import { z } from "zod";
import { TFunction } from "i18next";

export function makeStockSchema(t: TFunction) {
  return z.object({
    itemName: z.string().trim().min(2, t("stock.validation.nameMin")),
    price: z.number({ error: t("stock.validation.priceRequired") })
      .min(0, t("stock.validation.priceMin")),
    availableAmount: z.number({ error: t("stock.validation.amountRequired") })
      .min(0, t("stock.validation.amountMin")),
  });
}
export type TStockInput = z.infer<ReturnType<typeof makeStockSchema>>;