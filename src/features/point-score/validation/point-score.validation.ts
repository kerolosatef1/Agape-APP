import { z } from "zod";
import { TFunction } from "i18next";

export function makePointScoreSchema(t: TFunction) {
  const scoreField = z
    .number({ error: t("pointScore.validation.required") })
    .min(0, t("pointScore.validation.min0"));

  return z.object({
    name: z.string().trim().min(1, t("pointScore.validation.nameRequired")),
    topicScore: scoreField,
    preparationScore: scoreField,
    visitScore: scoreField,
    attendClassScore: scoreField,
    attendVolunteersMeetingScore: scoreField,
    festivalwinScore: scoreField,
    functionScore: scoreField,
    festivalwinIsLeadScore: scoreField,
  });
}

export type TPointScoreInput = z.infer<ReturnType<typeof makePointScoreSchema>>;