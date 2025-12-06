export type ActionResponse<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

export type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  quantity: number;
  category: string;
  imageUrl: string | null;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
};

export type User = {
  id: string;
  name: string | null;
  email: string;
  emailVerified: Date | null;
  image: string | null;
  role: 'USER' | 'ADMIN';
  createdAt: Date;
  updatedAt: Date;
};
