import type { z } from 'zod';

export const validateForm = (
  schema: z.ZodSchema,
  data: unknown,
): Record<string, string> => {
  const result = schema.safeParse(data);

  if (!result.success) {
    const errors: Record<string, string> = {};
    result.error.issues.forEach((error) => {
      if (error.path.length > 0) {
        const fieldName = error.path[0] as string;
        if (!errors[fieldName]) {
          errors[fieldName] = error.message;
        }
      }
    });
    return errors;
  }

  return {};
};

/** คืนข้อความ error แรกจาก Zod schema — ใช้กับ useSetupCrud.validate */
export const getFirstValidationError = (
  schema: z.ZodSchema,
  data: unknown,
): string | null => {
  const errors = validateForm(schema, data);
  return Object.values(errors)[0] ?? null;
};
