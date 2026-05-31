import { z } from "zod";
import { TFunction } from "i18next";

export function makeCantineSchema(t: TFunction) {
  return z.object({
    classId: z.number({ error: t("cantine.validation.classRequired") }).min(1, t("cantine.validation.classRequired")),
    nameVolunteer: z.string().trim().min(2, t("cantine.validation.volunteerMin")),
    stockId: z.number({ error: t("cantine.validation.itemRequired") }).min(1, t("cantine.validation.itemRequired")),
    amount: z.number({ error: t("cantine.validation.amountRequired") }).min(1, t("cantine.validation.amountMin")),
    payAmount: z.number({ error: t("cantine.validation.payRequired") }).min(0, t("cantine.validation.payMin")),
    other: z.string().optional(),
  });
}
export type TCantineInput = z.infer<ReturnType<typeof makeCantineSchema>>;