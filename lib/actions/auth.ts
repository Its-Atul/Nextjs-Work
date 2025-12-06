'use server';

import { signIn, signOut } from '@/lib/config/auth';
import prisma from '@/lib/db/prisma';
import { hashPassword } from '@/lib/utils/hash';
import { signUpSchema, type SignUpFormData } from '@/lib/validations/auth';
import { ActionResponse } from '@/types';
import { AuthError } from 'next-auth';
import { redirect } from 'next/navigation';

export async function signUpAction(data: SignUpFormData): Promise<ActionResponse> {
  try {
    const validated = signUpSchema.parse(data);

    const existingUser = await prisma.user.findUnique({
      where: { email: validated.email },
    });

    if (existingUser) {
      return { success: false, error: 'Email already exists' };
    }

    const hashedPassword = await hashPassword(validated.password);

    await prisma.user.create({
      data: {
        name: validated.name,
        email: validated.email,
        password: hashedPassword,
      },
    });

    return { success: true, data: undefined };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to sign up' };
  }
}

export async function signInAction(formData: FormData) {
  try {
    await signIn('credentials', {
      email: formData.get('email') as string,
      password: formData.get('password') as string,
      redirect: false,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, error: 'Invalid credentials' };
    }
    throw error;
  }
  redirect('/dashboard');
}

export async function signOutAction() {
  await signOut({ redirect: false });
  redirect('/auth/signin');
}
