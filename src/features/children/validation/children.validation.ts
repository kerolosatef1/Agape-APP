import { z } from "zod";
import { TFunction } from "i18next";

export function makeChildSchema(t: TFunction) {
  return z.object({
    chiledName: z
      .string()
      .trim()
      .min(1, t("children.validation.nameRequired"))
      .min(2, t("children.validation.nameMin")),
    gender: z.boolean(),
    description: z.string().optional(),
    typeNeedy: z.boolean(),
    classId: z.string().min(1, t("children.validation.classRequired")),
  });
}

export type TChildInput = z.infer<ReturnType<typeof makeChildSchema>>;