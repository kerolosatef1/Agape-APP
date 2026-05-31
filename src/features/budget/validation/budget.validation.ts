import { z } from "zod";
import { TFunction } from "i18next";

export function makeBudgetSchema(t: TFunction) {
  return z.object({
    volunteerName: z.string().trim().min(2, t("budget.validation.nameMin")),
    description: z.string().trim().min(3, t("budget.validation.descMin")),
    moneyAdd: z.number({ error: t("budget.validation.moneyRequired") })
      .min(1, t("budget.validation.moneyMin")),
  });
}
export type TBudgetInput = z.infer<ReturnType<typeof makeBudgetSchema>>;

export function makeWithdrawSchema(t: TFunction) {
  return z.object({
    volunteerName: z.string().trim().min(2, t("budget.validation.nameMin")),
    description: z.string().trim().min(3, t("budget.validation.descMin")),
    withdraw: z.number({ error: t("budget.validation.moneyRequired") })
      .min(1, t("budget.validation.moneyMin")),
    classId: z.number({ error: t("budget.validation.classRequired") })
      .min(1, t("budget.validation.classRequired")),
  });
}
export type TWithdrawInput = z.infer<ReturnType<typeof makeWithdrawSchema>>;