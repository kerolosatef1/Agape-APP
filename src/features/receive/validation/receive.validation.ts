import { z } from "zod";
import { TFunction } from "i18next";

export function makeReceiveSchema(t: TFunction) {
  return z.object({
    recieveFrom: z.string().trim().min(2, t("receive.validation.fromMin")),
    description: z.string().trim().min(3, t("receive.validation.descMin")),
    moneyAmount: z.number({ error: t("receive.validation.moneyRequired") })
      .min(1, t("receive.validation.moneyMin")),
    classId: z.number({ error: t("receive.validation.classRequired") })
      .min(1, t("receive.validation.classRequired")),
  });
}
export type TReceiveInput = z.infer<ReturnType<typeof makeReceiveSchema>>;