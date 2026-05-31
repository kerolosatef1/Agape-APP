import { z } from "zod";
import { TFunction } from "i18next";

export function makeMeetingSchema(t: TFunction) {
  return z.object({
    description: z.string().trim().min(3, t("volunteerMeetings.validation.descMin")),
    attendanceCount: z.number({ error: t("volunteerMeetings.validation.countRequired") })
      .min(0, t("volunteerMeetings.validation.countMin")),
  });
}
export type TMeetingInput = z.infer<ReturnType<typeof makeMeetingSchema>>;