'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { productSchema, type ProductFormData } from '@/lib/validations/product';
import { createProduct, updateProduct } from '@/lib/actions/products';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Product } from '@/types';

interface ProductFormProps {
  product?: Product;
  mode: 'create' | 'edit';
}

export function ProductForm({ product, mode }: ProductFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: product
      ? {
          name: product.name,
          description: product.description || '',
          price: product.price,
          quantity: product.quantity,
          category: product.category,
          imageUrl: product.imageUrl || '',
        }
      : undefined,
  });

  const onSubmit = async (data: ProductFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      const result =
        mode === 'create'
          ? await createProduct(data)
          : await updateProduct(product!.id, data);

      if (!result.success) {
        setError(result.error);
        return;
      }

      router.push('/products');
      router.refresh();
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      <Input
        {...register('name')}
        id="name"
        label="Product Name"
        placeholder="Enter product name"
        error={errors.name?.message}
      />

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          {...register('description')}
          id="description"
          rows={4}
          className="flex w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          placeholder="Enter product description"
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          {...register('price', { valueAsNumber: true })}
          id="price"
          type="number"
          step="0.01"
          label="Price"
          placeholder="0.00"
          error={errors.price?.message}
        />

        <Input
          {...register('quantity', { valueAsNumber: true })}
          id="quantity"
          type="number"
          label="Quantity"
          placeholder="0"
          error={errors.quantity?.message}
        />
      </div>

      <Input
        {...register('category')}
        id="category"
        label="Category"
        placeholder="Electronics, Clothing, etc."
        error={errors.category?.message}
      />

      <Input
        {...register('imageUrl')}
        id="imageUrl"
        label="Image URL"
        placeholder="https://example.com/image.jpg"
        error={errors.imageUrl?.message}
      />

      <div className="flex gap-4">
        <Button type="submit" isLoading={isLoading}>
          {mode === 'create' ? 'Create Product' : 'Update Product'}
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.back()}
          disabled={isLoading}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
