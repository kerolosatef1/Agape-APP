// كل الـ roles في النظام
export const ROLES = {
  ADMIN: "Admin",
  ADMIN_ASSISTANT: "AdminAssistant",
  CLASS_OFFICIAL: "ClassOfficial",
  FESTIVAL_OFFICIAL: "FestivalOfficial",
  CANTINE: "Cantine",
  SUPERVISION: "Supervision",
  VOLUNTEER_MEETING_OFFICIAL: "VolunteerMeettingOffetial",
  USER: "User",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

// تسميات العرض
export const ROLE_LABELS: Record<string, { en: string; ar: string }> = {
  Admin: { en: "Admin", ar: "مدير" },
  AdminAssistant: { en: "Admin Assistant", ar: "مساعد المدير" },
  ClassOfficial: { en: "Class Official", ar: "مسؤول الفصل" },
  FestivalOfficial: { en: "Festival Official", ar: "مسؤول المهرجانات" },
  Cantine: { en: "Cantine Officer", ar: "مسؤول المقصف" },
  Supervision: { en: "Supervision", ar: "إشراف" },
  VolunteerMeettingOffetial: { en: "Volunteer Meeting Official", ar: "مسؤول اجتماع الخدام" },
  User: { en: "User", ar: "مستخدم" },
};