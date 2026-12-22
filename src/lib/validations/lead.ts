
import { z } from "zod";

const leadStatusSchema = z.enum([
  "New",
  "Contacted",
  "Qualified",
  "Closed",
]);

export const createLeadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(100, "Name must be 100 characters or fewer"),

  email: z
    .string()
    .trim()
    .email("Please provide a valid email address")
    .max(255, "Email must be 255 characters or fewer"),

  phone: z
    .string()
    .trim()
    .max(30, "Phone must be 30 characters or fewer")
    .optional()
    .or(z.literal("")),

  company: z
    .string()
    .trim()
    .max(150, "Company must be 150 characters or fewer")
    .optional()
    .or(z.literal("")),

  message: z
    .string()
    .trim()
    .max(5000, "Message must be 5000 characters or fewer")
    .optional()
    .or(z.literal("")),
});

export const updateLeadSchema = z
  .object({
    name: createLeadSchema.shape.name.optional(),
    email: createLeadSchema.shape.email.optional(),
    phone: createLeadSchema.shape.phone,
    company: createLeadSchema.shape.company,
    message: createLeadSchema.shape.message,
    status: leadStatusSchema.optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field must be provided for an update"
  );
