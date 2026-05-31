import { z } from "zod";
import { TFunction } from "i18next";

export function makeTaskSchema(t: TFunction) {
  return z.object({
    taskDescription: z.string().trim().min(3, t("tasks.validation.descMin")),
    status: z.boolean(),
    taskScore: z.number({ error: t("tasks.validation.scoreRequired") })
      .min(0, t("tasks.validation.scoreMin"))
      .max(1000, t("tasks.validation.scoreMax")),
  });
}
export type TTaskInput = z.infer<ReturnType<typeof makeTaskSchema>>;