import { z } from "zod";
import { TFunction } from "i18next";

export function makeOrgNameSchema(t: TFunction) {
  return z.object({
    organizationName: z.string().trim().min(2, t("settings.validation.nameMin")),
  });
}
export type TOrgNameInput = z.infer<ReturnType<typeof makeOrgNameSchema>>;