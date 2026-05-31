export const API_CONFIG = {
  BASE_URL: process.env.EXPO_PUBLIC_API_BASE_URL || "https://church-service.runasp.net/api",
  IMAGE_BASE_URL: process.env.EXPO_PUBLIC_IMAGE_BASE_URL || "https://church-service.runasp.net",

  AUTH: {
    TOKEN: "/Auth/token",
    REGISTER_ORG: "/Auth/register-organization",
    REGISTER_USER: "/Auth/register",
    ORGANIZATIONS: "/Auth/Organizations",
    CHANGE_ORG: "/Auth/changeOrganization",
    LOGOUT: "/account/logout",
  },

  MEMBERS: {
    LIST: "/Members",
    BY_ID: (id: string) => `/Members/${id}`,
    REGISTER: "/Members/register",
  },

  ORGANIZATION: {
    PROFILE: "/Organizations/profile",
    QR: "/Organizations/qr",
  },
} as const;