import { z } from "zod";
export const draftSchema = z.object({
  firstName: z.string().trim().min(1, "Введите имя").max(80),
  lastName: z.string().trim().min(1, "Введите фамилию").max(80),
  age: z.number().int().min(0).max(120), gender: z.enum(["male", "female", "other"]),
  email: z.email("Введите корректный email"), phone: z.string().max(80), username: z.string().trim().max(80),
  company: z.object({ name: z.string().max(150), title: z.string().max(150) }),
  address: z.object({ city: z.string().max(100), country: z.string().max(100) })
});
