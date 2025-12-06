'use server';

import { revalidatePath } from 'next/cache';
import { auth } from '@/lib/config/auth';
import prisma from '@/lib/db/prisma';
import { productSchema, updateProductSchema, type ProductFormData } from '@/lib/validations/product';
import { ActionResponse } from '@/types';

export async function createProduct(data: ProductFormData): Promise<ActionResponse<string>> {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return { success: false, error: 'Unauthorized' };
    }

    const validated = productSchema.parse(data);

    const product = await prisma.product.create({
      data: {
        name: validated.name,
        description: validated.description,
        price: typeof validated.price === 'string' ? parseFloat(validated.price) : validated.price,
        quantity: typeof validated.quantity === 'string' ? parseInt(validated.quantity) : validated.quantity,
        category: validated.category,
        imageUrl: validated.imageUrl,
        userId: session.user.id,
      },
    });

    revalidatePath('/products');
    revalidatePath('/dashboard');

    return { success: true, data: product.id };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to create product' };
  }
}

export async function updateProduct(id: string, data: ProductFormData): Promise<ActionResponse> {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return { success: false, error: 'Unauthorized' };
    }

    const product = await prisma.product.findUnique({
      where: { id },
      select: { userId: true },
    });

    if (!product) {
      return { success: false, error: 'Product not found' };
    }

    if (product.userId !== session.user.id && session.user.role !== 'ADMIN') {
      return { success: false, error: 'Forbidden' };
    }

    const validated = productSchema.parse(data);

    await prisma.product.update({
      where: { id },
      data: {
        name: validated.name,
        description: validated.description,
        price: typeof validated.price === 'string' ? parseFloat(validated.price) : validated.price,
        quantity: typeof validated.quantity === 'string' ? parseInt(validated.quantity) : validated.quantity,
        category: validated.category,
        imageUrl: validated.imageUrl,
      },
    });

    revalidatePath('/products');
    revalidatePath(`/products/${id}`);
    revalidatePath('/dashboard');

    return { success: true, data: undefined };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to update product' };
  }
}

export async function deleteProduct(id: string): Promise<ActionResponse> {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return { success: false, error: 'Unauthorized' };
    }

    const product = await prisma.product.findUnique({
      where: { id },
      select: { userId: true },
    });

    if (!product) {
      return { success: false, error: 'Product not found' };
    }

    if (product.userId !== session.user.id && session.user.role !== 'ADMIN') {
      return { success: false, error: 'Forbidden' };
    }

    await prisma.product.delete({
      where: { id },
    });

    revalidatePath('/products');
    revalidatePath('/dashboard');

    return { success: true, data: undefined };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to delete product' };
  }
}

export async function getProducts(category?: string) {
  const session = await auth();

  if (!session?.user?.id) {
    return [];
  }

  const products = await prisma.product.findMany({
    where: {
      ...(category && { category }),
      userId: session.user.id,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return products;
}

export async function getProduct(id: string) {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  if (!product) {
    return null;
  }

  if (product.userId !== session.user.id && session.user.role !== 'ADMIN') {
    return null;
  }

  return product;
}
