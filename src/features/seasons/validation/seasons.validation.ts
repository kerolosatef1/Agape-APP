import { z } from "zod";
import { TFunction } from "i18next";

export function makeSeasonSchema(t: TFunction) {
  return z.object({
    name: z.string().trim().min(1, t("seasons.validation.nameRequired")),
    password: z.string().min(8, t("seasons.validation.passwordMin")),
  });
}
export type TSeasonInput = z.infer<ReturnType<typeof makeSeasonSchema>>;

export function makeActivateSchema(t: TFunction) {
  return z.object({
    password: z.string().min(8, t("seasons.validation.passwordMin")),
  });
}
export type TActivateInput = z.infer<ReturnType<typeof makeActivateSchema>>;