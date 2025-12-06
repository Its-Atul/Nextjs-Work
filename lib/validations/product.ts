import { z } from 'zod';

export const productSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name must be less than 100 characters'),
  description: z.string().max(1000, 'Description must be less than 1000 characters').optional(),
  price: z.number().min(0, 'Price must be positive').or(z.string().transform(val => parseFloat(val))),
  quantity: z.number().int().min(0, 'Quantity must be positive').or(z.string().transform(val => parseInt(val))),
  category: z.string().min(1, 'Category is required'),
  imageUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
});

export const updateProductSchema = productSchema.partial().extend({
  id: z.string(),
});

export type ProductFormData = z.infer<typeof productSchema>;
export type UpdateProductFormData = z.infer<typeof updateProductSchema>;
