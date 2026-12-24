import { z } from "zod";

export const phoneMk = z
  .string()
  .trim()
  .refine((v) => /^(\+389|0)7\d{7}$/.test(v.replace(/[\s/-]/g, "")), {
    message: "Внесете валиден македонски мобилен број (на пр. 070 123 456).",
  });

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Внесете го вашето име и презиме.").max(100),
    email: z.email("Внесете валидна е-пошта."),
    phone: phoneMk,
    password: z.string().min(8, "Лозинката мора да има најмалку 8 карактери."),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Лозинките не се совпаѓаат.",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.email("Внесете валидна е-пошта."),
  password: z.string().min(1, "Внесете ја лозинката."),
});

const checkoutItem = z.object({
  productId: z.uuid("Невалиден производ."),
  quantity: z.number().int().min(1).max(999),
});

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Внесете име и презиме.").max(100),
  customerPhone: phoneMk,
  customerCity: z.string().trim().min(2, "Внесете град / општина.").max(80),
  deliveryAddress: z.string().trim().min(5, "Внесете адреса за достава.").max(200),
  apartmentDetails: z.string().trim().max(200).optional().or(z.literal("")),
  deliveryNotes: z.string().trim().max(500).optional().or(z.literal("")),
  items: z.array(checkoutItem).min(1, "Кошничката е празна.").max(50),
  idempotencyKey: z.string().min(8).max(100),
});

export const productSchema = z.object({
  id: z.uuid().optional().or(z.literal("")),
  name: z.string().trim().min(2, "Внесете назив на производ.").max(150),
  slug: z.string().trim().max(150).optional().or(z.literal("")),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  price: z.coerce.number().min(0, "Цената не може да биде негативна."),
  compareAtPrice: z.coerce.number().min(0).nullable().optional(),
  imageUrl: z.string().trim().max(1000).optional().or(z.literal("")),
  category: z.string().trim().min(1, "Внесете категорија.").max(80),
  packageQuantity: z.coerce.number().int().min(1),
  eggSize: z.enum(["S", "M", "L", "XL", ""]).optional(),
  stockQuantity: z.coerce.number().int().min(0),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
});

export const settingsSchema = z.object({
  storeName: z.string().trim().min(1).max(120),
  contactPhone: z.string().trim().max(40).optional().or(z.literal("")),
  contactEmail: z.string().trim().max(150).optional().or(z.literal("")),
  businessAddress: z.string().trim().max(300).optional().or(z.literal("")),
  facebookUrl: z.string().trim().max(300).optional().or(z.literal("")),
  instagramUrl: z.string().trim().max(300).optional().or(z.literal("")),
  workingHours: z.string().trim().max(120).optional().or(z.literal("")),
  minimumOrder: z.coerce.number().min(0),
  freeDeliveryThreshold: z.coerce.number().min(0).nullable().optional(),
  defaultDeliveryFee: z.coerce.number().min(0),
});

export const zoneSchema = z.object({
  id: z.uuid().optional().or(z.literal("")),
  zoneName: z.string().trim().min(1, "Внесете назив на зона.").max(100),
  city: z.string().trim().min(1, "Внесете град.").max(80),
  deliveryFee: z.coerce.number().min(0),
  minimumOrder: z.coerce.number().min(0),
  isActive: z.boolean(),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Внесете име и презиме.").max(100),
  email: z.email("Внесете валидна е-пошта."),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  message: z.string().trim().min(10, "Пораката е прекратка.").max(2000),
});

export const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone: phoneMk.or(z.literal("")).optional(),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
