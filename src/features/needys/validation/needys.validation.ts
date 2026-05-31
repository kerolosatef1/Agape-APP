import { z } from "zod";
import { TFunction } from "i18next";

export function makeNeedySchema(t: TFunction) {
  return z.object({
    chiledId: z.number({ error: t("needys.validation.childRequired") })
      .min(1, t("needys.validation.childRequired")),
    description_visit: z.string().trim().min(2, t("needys.validation.descMin")),
  });
}
export type TNeedyInput = z.infer<ReturnType<typeof makeNeedySchema>>;