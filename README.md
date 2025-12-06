# Next.js Production CRUD Application

A comprehensive, production-level CRUD application built with Next.js 15, demonstrating best practices and modern web development patterns.

## Table of Contents

1. [Features](#features)
2. [Tech Stack](#tech-stack)
3. [Getting Started](#getting-started)
4. [Project Structure](#project-structure)
5. [Next.js Concepts Explained](#nextjs-concepts-explained)
6. [Database Schema](#database-schema)
7. [API Documentation](#api-documentation)
8. [Deployment](#deployment)

## Features

- ✅ Full CRUD operations (Create, Read, Update, Delete)
- ✅ Authentication & Authorization (NextAuth.js v5)
- ✅ Server Actions & API Routes
- ✅ Database integration with Prisma ORM
- ✅ Type-safe validation with Zod
- ✅ Form handling with React Hook Form
- ✅ Protected routes with middleware
- ✅ Role-based access control
- ✅ Responsive UI with Tailwind CSS
- ✅ Error handling and loading states
- ✅ Production-ready architecture

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: NextAuth.js v5
- **Validation**: Zod
- **Forms**: React Hook Form
- **Styling**: Tailwind CSS
- **Password Hashing**: bcrypt

## Getting Started

### Prerequisites

- Node.js 18+ installed
- PostgreSQL database (local or cloud)
- Package manager (npm, yarn, or pnpm)

### Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd next-js
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   ```bash
   cp .env.example .env
   ```

   Update `.env` with your configuration:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/nextjs_crud"
   NEXTAUTH_SECRET="your-secret-key-here"
   NEXTAUTH_URL="http://localhost:3000"
   ```

   Generate a secure secret:
   ```bash
   openssl rand -base64 32
   ```

4. **Set up the database**:
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Run the development server**:
   ```bash
   npm run dev
   ```

6. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
next-js/
├── app/                      # App Router directory
│   ├── api/                  # API Routes
│   │   └── auth/             # NextAuth API endpoints
│   ├── auth/                 # Authentication pages
│   │   ├── signin/           # Sign in page
│   │   └── signup/           # Sign up page
│   ├── dashboard/            # Dashboard page
│   ├── products/             # Product pages
│   │   ├── [id]/             # Dynamic product detail pages
│   │   │   ├── edit/         # Edit product page
│   │   │   └── page.tsx      # Product detail page
│   │   ├── new/              # Create product page
│   │   └── page.tsx          # Products list page
│   ├── layout.tsx            # Root layout
│   ├── page.tsx              # Home page
│   └── globals.css           # Global styles
├── components/               # React components
│   ├── forms/                # Form components
│   │   └── product-form.tsx  # Product form
│   ├── layouts/              # Layout components
│   │   └── navbar.tsx        # Navigation bar
│   └── ui/                   # UI components
│       ├── button.tsx        # Button component
│       ├── card.tsx          # Card component
│       └── input.tsx         # Input component
├── lib/                      # Library code
│   ├── actions/              # Server Actions
│   │   ├── auth.ts           # Auth actions
│   │   └── products.ts       # Product actions
│   ├── config/               # Configuration
│   │   └── auth.ts           # NextAuth config
│   ├── db/                   # Database
│   │   └── prisma.ts         # Prisma client
│   ├── utils/                # Utility functions
│   │   ├── cn.ts             # Class name utility
│   │   ├── format.ts         # Formatting utilities
│   │   └── hash.ts           # Password hashing
│   └── validations/          # Zod schemas
│       ├── auth.ts           # Auth validation
│       └── product.ts        # Product validation
├── prisma/                   # Prisma configuration
│   └── schema.prisma         # Database schema
├── types/                    # TypeScript types
│   ├── index.ts              # Shared types
│   └── next-auth.d.ts        # NextAuth type extensions
├── middleware.ts             # Next.js middleware
└── package.json              # Dependencies
```

## Next.js Concepts Explained

### 1. App Router

Next.js 15 uses the App Router (introduced in Next.js 13) which brings several improvements:

- **File-based routing**: Folders in the `app` directory define routes
- **Layouts**: Shared UI between routes using `layout.tsx`
- **Server Components**: React Server Components by default
- **Loading UI**: Built-in loading states with `loading.tsx`
- **Error handling**: Error boundaries with `error.tsx`

**Example structure**:
```
app/
├── layout.tsx           → Root layout for all pages
├── page.tsx             → Home page (/)
├── dashboard/
│   └── page.tsx         → Dashboard (/dashboard)
└── products/
    ├── page.tsx         → Products list (/products)
    ├── [id]/
    │   └── page.tsx     → Product detail (/products/:id)
    └── new/
        └── page.tsx     → New product (/products/new)
```

### 2. Server Components vs Client Components

**Server Components** (default):
- Run on the server only
- Can directly access databases and APIs
- Don't increase client bundle size
- Cannot use browser APIs or hooks like `useState`, `useEffect`

```tsx
// Server Component (default)
export default async function ProductsPage() {
  const products = await getProducts(); // Direct DB access
  return <div>{products.map(p => <ProductCard key={p.id} {...p} />)}</div>;
}
```

**Client Components**:
- Marked with `'use client'` directive
- Can use hooks and browser APIs
- Required for interactivity

```tsx
'use client'; // Client Component

import { useState } from 'react';

export function ProductForm() {
  const [isLoading, setIsLoading] = useState(false);
  // ... form logic
}
```

### 3. Server Actions

Server Actions allow you to run server-side code directly from client components without creating API routes.

```tsx
'use server'; // Mark file as containing Server Actions

export async function createProduct(data: ProductFormData) {
  // This runs on the server
  const product = await prisma.product.create({ data });
  revalidatePath('/products'); // Revalidate cached data
  return { success: true, data: product.id };
}
```

Use in client components:
```tsx
'use client';

import { createProduct } from '@/lib/actions/products';

export function ProductForm() {
  const onSubmit = async (data) => {
    const result = await createProduct(data); // Calls server
    if (result.success) {
      // Handle success
    }
  };
  // ...
}
```

### 4. Data Fetching

**Server-side fetching** (in Server Components):
```tsx
async function getData() {
  const res = await fetch('https://api.example.com/data', {
    cache: 'no-store', // Disable caching
    // or
    next: { revalidate: 3600 }, // Revalidate every hour
  });
  return res.json();
}

export default async function Page() {
  const data = await getData();
  return <div>{data}</div>;
}
```

**Database queries**:
```tsx
import prisma from '@/lib/db/prisma';

export default async function ProductsPage() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: 'desc' },
  });
  return <ProductsList products={products} />;
}
```

### 5. Caching & Revalidation

Next.js automatically caches data and pages for performance.

**Revalidate cache after mutations**:
```tsx
import { revalidatePath } from 'next/cache';

export async function updateProduct(id: string, data: ProductData) {
  await prisma.product.update({ where: { id }, data });

  // Revalidate specific paths
  revalidatePath('/products');
  revalidatePath(`/products/${id}`);
}
```

**Cache control**:
```tsx
// Disable caching for a route
export const dynamic = 'force-dynamic';

// Revalidate at intervals
export const revalidate = 60; // seconds
```

### 6. Middleware

Middleware runs before requests are completed, perfect for authentication:

```tsx
// middleware.ts
import { NextResponse } from 'next/server';
import { auth } from '@/lib/config/auth';

export async function middleware(request: NextRequest) {
  const session = await auth();

  if (!session && request.nextUrl.pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/auth/signin', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
```

### 7. Route Handlers (API Routes)

Create API endpoints using Route Handlers:

```tsx
// app/api/products/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const products = await prisma.product.findMany();
  return NextResponse.json(products);
}

export async function POST(request: NextRequest) {
  const data = await request.json();
  const product = await prisma.product.create({ data });
  return NextResponse.json(product, { status: 201 });
}
```

### 8. Dynamic Routes

**Single dynamic segment**:
```
app/products/[id]/page.tsx → /products/123
```

```tsx
export default async function ProductPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params;
  const product = await getProduct(id);
  return <ProductDetail product={product} />;
}
```

**Multiple dynamic segments**:
```
app/blog/[category]/[slug]/page.tsx → /blog/tech/nextjs-guide
```

**Catch-all routes**:
```
app/docs/[...slug]/page.tsx → /docs/a, /docs/a/b, /docs/a/b/c
```

### 9. Loading States

Create loading UI with `loading.tsx`:

```tsx
// app/products/loading.tsx
export default function Loading() {
  return <div>Loading products...</div>;
}
```

Or use Suspense:
```tsx
import { Suspense } from 'react';

export default function Page() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <ProductsList />
    </Suspense>
  );
}
```

### 10. Error Handling

Create error boundaries with `error.tsx`:

```tsx
// app/products/error.tsx
'use client';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div>
      <h2>Something went wrong!</h2>
      <button onClick={() => reset()}>Try again</button>
    </div>
  );
}
```

### 11. Metadata

Define SEO metadata:

```tsx
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Products',
  description: 'Browse our products',
};

// Or dynamic metadata
export async function generateMetadata({ params }): Promise<Metadata> {
  const product = await getProduct(params.id);
  return {
    title: product.name,
    description: product.description,
  };
}
```

### 12. TypeScript Integration

Next.js has first-class TypeScript support:

```tsx
// Typed page props
type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function Page({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { query } = await searchParams;
  // ...
}
```

## Database Schema

Our Prisma schema defines two models:

```prisma
model User {
  id            String    @id @default(cuid())
  name          String?
  email         String    @unique
  emailVerified DateTime?
  password      String
  image         String?
  role          Role      @default(USER)
  products      Product[]
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  @@index([email])
}

enum Role {
  USER
  ADMIN
}

model Product {
  id          String   @id @default(cuid())
  name        String
  description String?
  price       Float
  quantity    Int      @default(0)
  category    String
  imageUrl    String?
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([userId])
  @@index([category])
}
```

### Migrations

```bash
# Generate Prisma Client
npx prisma generate

# Push schema to database (development)
npx prisma db push

# Create migration (production)
npx prisma migrate dev --name init

# View database
npx prisma studio
```

## API Documentation

### Authentication

#### Sign Up
- **Action**: `signUpAction(data: SignUpFormData)`
- **Validation**: Name (2-50 chars), email, password (8+ chars, uppercase, lowercase, number)
- **Returns**: `ActionResponse`

#### Sign In
- **Action**: `signInAction(formData: FormData)`
- **Credentials**: email, password
- **Redirects**: `/dashboard` on success

#### Sign Out
- **Action**: `signOutAction()`
- **Redirects**: `/auth/signin`

### Products

#### Create Product
- **Action**: `createProduct(data: ProductFormData)`
- **Auth**: Required
- **Fields**: name, description, price, quantity, category, imageUrl
- **Returns**: `ActionResponse<string>` (product ID)

#### Update Product
- **Action**: `updateProduct(id: string, data: ProductFormData)`
- **Auth**: Required (owner or admin)
- **Returns**: `ActionResponse`

#### Delete Product
- **Action**: `deleteProduct(id: string)`
- **Auth**: Required (owner or admin)
- **Returns**: `ActionResponse`

#### Get Products
- **Action**: `getProducts(category?: string)`
- **Auth**: Required
- **Returns**: `Product[]`

#### Get Product
- **Action**: `getProduct(id: string)`
- **Auth**: Required (owner or admin)
- **Returns**: `Product | null`

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project to Vercel
3. Add environment variables
4. Deploy

### Environment Variables

Required for production:
```env
DATABASE_URL="postgresql://..."
NEXTAUTH_SECRET="<generated-secret>"
NEXTAUTH_URL="https://your-domain.com"
NODE_ENV="production"
```

### Database Setup

For production, use a managed PostgreSQL service:
- [Vercel Postgres](https://vercel.com/docs/storage/vercel-postgres)
- [Supabase](https://supabase.com/)
- [Railway](https://railway.app/)
- [Neon](https://neon.tech/)

### Build Command

```bash
npm run build
```

### Post-deployment

Run migrations:
```bash
npx prisma migrate deploy
```

## Best Practices Demonstrated

1. **Separation of Concerns**: Business logic in actions, UI in components
2. **Type Safety**: TypeScript throughout, Zod for runtime validation
3. **Security**: Password hashing, protected routes, CSRF protection
4. **Performance**: Server Components, caching, optimistic updates
5. **Error Handling**: Try-catch blocks, error boundaries
6. **Code Organization**: Clear folder structure, modular code
7. **Validation**: Client and server-side validation
8. **Accessibility**: Semantic HTML, proper labels
9. **Responsive Design**: Mobile-first Tailwind CSS
10. **Production Ready**: Environment variables, error logging

## License

MIT
