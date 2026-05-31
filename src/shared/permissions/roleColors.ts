// ألوان كل دور (للعرض)
export const ROLE_COLORS: Record<string, { bg: string; text: string }> = {
  Admin: { bg: "rgba(196,148,61,0.15)", text: "#c4943d" },
  AdminAssistant: { bg: "rgba(139,26,58,0.1)", text: "#8b1a3a" },
  ClassOfficial: { bg: "rgba(26,26,110,0.1)", text: "#1a1a6e" },
  FestivalOfficial: { bg: "rgba(217,119,6,0.1)", text: "#d97706" },
  Cantine: { bg: "rgba(5,150,105,0.1)", text: "#059669" },
  Supervision: { bg: "rgba(124,58,237,0.1)", text: "#7c3aed" },
  VolunteerMeettingOffetial: { bg: "rgba(59,130,246,0.1)", text: "#3b82f6" },
  User: { bg: "rgba(107,114,128,0.1)", text: "#6b7280" },
};

export const getRoleStyle = (role: string) =>
  ROLE_COLORS[role] || { bg: "rgba(107,114,128,0.1)", text: "#6b7280" };