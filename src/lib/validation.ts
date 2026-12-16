import { z } from "zod";
import { CATEGORY_SLUGS } from "@/lib/categories";
import { getDictionary } from "@/lib/i18n";

export type ValidationMessages = ReturnType<typeof getDictionary>["form"];

export function createSchemas(m: ValidationMessages) {
  const emailSchema = z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email(m.emailInvalid));

  const httpUrlSchema = z
    .string()
    .trim()
    .min(1, m.feedUrlRequired)
    .refine((value) => /^https?:\/\//i.test(value), m.httpOnly)
    .pipe(z.url(m.urlInvalid));

  const loginSchema = z.object({
    email: emailSchema,
    password: z.string().min(1, m.passwordRequired),
  });

  const registerSchema = z.object({
    name: z.string().trim().min(2, m.nameMin).max(60, m.nameMax),
    email: emailSchema,
    password: z.string().min(8, m.passwordMin).max(72, m.passwordMax),
  });

  const profileSchema = z.object({
    name: z.string().trim().min(2, m.nameMin).max(60, m.nameMax),
    email: emailSchema,
  });

  const passwordSchema = z
    .object({
      currentPassword: z.string().min(1, m.currentPasswordRequired),
      newPassword: z.string().min(8, m.passwordMin).max(72, m.passwordMax),
      confirmPassword: z.string().min(1, m.confirmPasswordRequired),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      message: m.passwordsNoMatch,
      path: ["confirmPassword"],
    });

  const sourceSchema = z.object({
    name: z.string().trim().min(2, m.sourceNameRequired).max(80, m.sourceNameMax),
    feedUrl: httpUrlSchema,
    siteUrl: z
      .string()
      .trim()
      .optional()
      .transform((value) => (value ? value : undefined))
      .pipe(httpUrlSchema.optional()),
    category: z.enum(CATEGORY_SLUGS),
  });

  const updateSourceSchema = sourceSchema.extend({
    id: z.string().min(1),
  });

  const idSchema = z.object({ id: z.string().min(1) });

  const feedQuerySchema = z.object({
    q: z.string().trim().max(120).optional(),
    category: z.enum(CATEGORY_SLUGS).optional(),
    page: z.coerce.number().int().min(1).max(999).optional(),
    sort: z.enum(["newest", "oldest"]).optional(),
  });

  return {
    loginSchema,
    registerSchema,
    profileSchema,
    passwordSchema,
    sourceSchema,
    updateSourceSchema,
    idSchema,
    feedQuerySchema,
  };
}

const defaults = createSchemas(getDictionary("en").form);

export const loginSchema = defaults.loginSchema;
export const registerSchema = defaults.registerSchema;
export const profileSchema = defaults.profileSchema;
export const passwordSchema = defaults.passwordSchema;
export const sourceSchema = defaults.sourceSchema;
export const updateSourceSchema = defaults.updateSourceSchema;
export const idSchema = defaults.idSchema;
export const feedQuerySchema = defaults.feedQuerySchema;

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type SourceInput = z.infer<typeof sourceSchema>;
