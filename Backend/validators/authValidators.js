const z = require("zod");
const { name, email, password } = require("./commonValidators");

const registerSchema = z.object({
  name,
  email,
  password,
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().min(1, "Email is required"),
  password: z.string().min(1, "Password is required"),
});

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: password,
  })
  .refine((d) => d.currentPassword !== d.newPassword, {
    message: "New password must be different from current password",
    path: ["newPassword"],
  });

const verifySchema = z.object({
  email: email,
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6-digit code sent to you"),
});

const resendSchema = z.object({ email: email });

module.exports = {
  registerSchema,
  loginSchema,
  changePasswordSchema,
  verifySchema,
  resendSchema,
};
