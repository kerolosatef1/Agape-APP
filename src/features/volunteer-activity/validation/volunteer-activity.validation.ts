import { z } from "zod";
import { TFunction } from "i18next";

export function makeVolunteerActivitySchema(t: TFunction) {
  return z.object({
    userId: z.string().min(1, t("volunteerActivity.validation.servantRequired")),
    classId: z.number({ error: t("volunteerActivity.validation.classRequired") })
      .min(1, t("volunteerActivity.validation.classRequired")),
    isTopic: z.boolean(),
    topicName: z.string().optional(),
    attendClass: z.boolean(),
    visitation: z.boolean(),
    lessonPreparation: z.boolean(),
  }).refine(
    (data) => !data.isTopic || (data.topicName != null && data.topicName.trim().length >= 2),
    { message: t("volunteerActivity.validation.topicRequired"), path: ["topicName"] }
  );
}
export type TVolunteerActivityInput = z.infer<ReturnType<typeof makeVolunteerActivitySchema>>;