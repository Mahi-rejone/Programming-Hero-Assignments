import { z } from "zod";

const signup_validation_schema = z.object({
  name: z.string().trim().min(2, { error: "Required" }).max(255),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(2, { error: "Required" })
    .max(255)
    .pipe(z.email({ error: "Must be a valid email" })),
  password: z
    .string()
    .min(6, { error: "Must be at least 6 characters" })
    .max(72, { error: "Password is too long" }),
  role: z
    .enum(["attendee", "organizer"], {
      error: "Must be attendee or organizer",
    })
    .optional(),
});

const login_validation_schema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, { error: "Required" })
    .pipe(z.email({ error: "Must be a valid email" })),

  password: z.string().min(1, { error: "Required" }),
});

export const authValidation = {
  signup_validation_schema,
  login_validation_schema,
};
