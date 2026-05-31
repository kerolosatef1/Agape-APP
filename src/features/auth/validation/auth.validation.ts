import { z } from "zod";

export const loginSchema = z.object({
  username: z.string().min(1, "اسم المستخدم مطلوب").min(3, "3 أحرف على الأقل"),
  password: z.string().min(1, "كلمة المرور مطلوبة").min(6, "6 أحرف على الأقل"),
});
export type TLoginInput = z.infer<typeof loginSchema>;

export const registerOrgSchema = z
  .object({
    nameOrganization: z.string().min(1, "اسم الكنيسة مطلوب"),
    name: z.string().min(1, "الاسم الكامل مطلوب"),
    userName: z.string().min(3, "3 أحرف على الأقل"),
    email: z.string().email("بريد إلكتروني غير صحيح"),
    password: z.string().min(6, "6 أحرف على الأقل"),
    confirmPassword: z.string().min(1, "تأكيد كلمة المرور مطلوب"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "كلمتا المرور غير متطابقتين",
    path: ["confirmPassword"],
  });
export type TRegisterOrgInput = z.infer<typeof registerOrgSchema>;

// ── جديد: نسيت كلمة المرور ──
export const forgotPasswordSchema = z.object({
  email: z.string().email("بريد إلكتروني غير صحيح"),
});
export type TForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

// ── جديد: إعادة تعيين كلمة المرور ──
export const resetPasswordSchema = z
  .object({
    password: z.string().min(6, "6 أحرف على الأقل"),
    confirmPassword: z.string().min(1, "تأكيد كلمة المرور مطلوب"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "كلمتا المرور غير متطابقتين",
    path: ["confirmPassword"],
  });
export type TResetPasswordInput = z.infer<typeof resetPasswordSchema>;