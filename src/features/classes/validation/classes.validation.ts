import { z } from "zod";
import { TFunction } from "i18next";

export function makeClassSchema(t: TFunction) {
  return z.object({
    className: z.string().min(1, t("classes.validation.nameRequired")),
    classSerialNo: z
      .number({ error: t("classes.validation.serialRequired") })
      .min(1, t("classes.validation.serialMin")),
  });
}

export type TClassInput = z.infer<ReturnType<typeof makeClassSchema>>;