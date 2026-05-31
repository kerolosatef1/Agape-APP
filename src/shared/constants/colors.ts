// نفس ألوان الويب بالظبط (Deep Blue + Gold + Burgundy)
export const COLORS = {
  // Primary - Deep Blue
  primary: "#1a1a6e",
  primaryLight: "#2a2a8e",
  primaryDark: "#13134f",

  // Accent - Gold
  gold: "#c4943d",
  goldLight: "#d4a94a",
  goldDark: "#9a7430",

  // Alert - Burgundy
  burgundy: "#8b1a3a",
  burgundyLight: "#a83253",

  // Surfaces
  background: "#f8f9fb",
  surface: "#ffffff",

  // Text
  text: "#1a1a1a",
  textSecondary: "#6b7280",
  textMuted: "#9ca3af",

  // Semantic
  error: "#dc2626",
  success: "#16a34a",
  warning: "#f59e0b",
  info: "#2563eb",

  // Borders
  border: "#e5e7eb",
  borderLight: "#f3f4f6",

  white: "#ffffff",
  black: "#000000",

  // Gradients (للاستخدام مع expo-linear-gradient)
  gradientPrimary: ["#1a1a6e", "#2a2a8e"] as const,
  gradientCardHeader: ["rgba(26,26,110,0.06)", "rgba(196,148,61,0.03)"] as const,
} as const;