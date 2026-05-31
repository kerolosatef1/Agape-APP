import { z } from "zod";
import { TFunction } from "i18next";

export function makeNameSchema(t: TFunction) {
  return z.object({ name: z.string().trim().min(2, t("profile.validation.nameMin")) });
}
export type TNameInput = z.infer<ReturnType<typeof makeNameSchema>>;

export function makeEmailSchema(t: TFunction) {
  return z.object({ email: z.string().trim().email(t("profile.validation.emailInvalid")) });
}
export type TEmailInput = z.infer<ReturnType<typeof makeEmailSchema>>;