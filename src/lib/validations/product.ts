import { z } from "zod";

export const productEditSchema = z.object({
  name: z.string().min(2, "Product name must be at least 2 characters"),
  categoryId: z.string().min(1, "Category is required"),
  barcode: z.string().min(4, "Barcode must be at least 4 characters"),
  sku: z.string().min(3, "SKU must be at least 3 characters"),
  price: z.coerce.number().min(1, "Price must be greater than 0"),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
  description: z.string().max(500, "Description is too long").optional(),
  imageUrl: z.string().url("Image must be a valid URL"),
  active: z.boolean().optional()
});

export type ProductEditFormValues = z.infer<typeof productEditSchema>;
