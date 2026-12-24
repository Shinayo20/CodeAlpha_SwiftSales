require("dotenv").config();
const z = require("zod");

const schema = z
  .object({
    NODE_ENV: z
      .enum(["development", "production", "test"])
      .default("development"),
    PORT: z.coerce.number().default(3500),
    MONGO_URI: z.string().min(1, "MONGO_URI is required"),
    CLIENT_URL: z.url().default("http:localhost:5500"),
    JWT_ACCESS_SECRET: z.string().min(32, "JWT_ACCESS_SECRET is required"),
    JWT_REFRESH_SECRET: z.string().min(32, "JWT_REFRESH_SECRET is required"),
    EMAIL_USER: z
      .string()
      .trim()
      .toLowerCase()
      .pipe(z.email("EMAIL_USER must be a valid email")),
    EMAIL_PASS: z.string().min(1, "EMAIL_PASS is required"),
    CLOUDINARY_CLOUD_NAME: z
      .string()
      .min(1, "CLOUDINARY_CLOUD_NAME is required"),
    CLOUDINARY_API_KEY: z.string().min(1, "CLOUDINARY_API_KEY is required"),
    CLOUDINARY_API_SECRET: z
      .string()
      .min(1, "CLOUDINARY_API_SECRET is required"),
    PAYSTACK_SECRET_KEY: z.string().startsWith("sk_", "must start with sk_"),
  })
  .refine((d) => d.JWT_ACCESS_SECRET !== d.JWT_REFRESH_SECRET, {
    message: "JWT_ACCESS_SECRET must be different from JWT_REFRESH_SECRET",
    path: ["JWT_REFRESH_SECRET"],
  });

const result = schema.safeParse(process.env);

if (!result.success) {
  const issues = result.error.issues.map(
    (i) => `${i.path.join(".")}: ${i.message}`,
  );
  console.log(`Invalid environmental variables: ${issues.join("\n")}`);
  process.exit(1);
}

const env = result.data;

module.exports = {
  nodeEnv: env.NODE_ENV,
  port: env.PORT,
  mongoUri: env.MONGO_URI,
  clientUrl: env.CLIENT_URL,
  jwt: {
    accessToken: env.JWT_ACCESS_SECRET,
    refreshToken: env.JWT_REFRESH_SECRET,
    accessExpires: "30m",
    refreshExpires: "1h",
  },
  email: {
    emailUser: env.EMAIL_USER,
    emailPass: env.EMAIL_PASS,
  },
  cloudinary: {
    cloudinaryName: env.CLOUDINARY_CLOUD_NAME,
    cloudinaryKey: env.CLOUDINARY_API_KEY,
    cloudinarySecret: env.CLOUDINARY_API_SECRET,
  },
  paystack: {
    secretKey: env.PAYSTACK_SECRET_KEY,
  },
};
