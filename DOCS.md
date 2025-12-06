# Next.js Mastery Guide

This comprehensive guide will take you from beginner to master in Next.js development. Study this document to understand all core concepts and best practices.

## Table of Contents

1. [Core Concepts](#core-concepts)
2. [App Router Deep Dive](#app-router-deep-dive)
3. [Rendering Strategies](#rendering-strategies)
4. [Data Fetching Patterns](#data-fetching-patterns)
5. [Caching & Performance](#caching--performance)
6. [Authentication & Security](#authentication--security)
7. [Database Integration](#database-integration)
8. [Form Handling](#form-handling)
9. [Error Handling](#error-handling)
10. [Production Best Practices](#production-best-practices)

---

## Core Concepts

### 1. Next.js Architecture

Next.js is a React meta-framework that provides:
- **File-system based routing**: URLs map to files/folders
- **Server and Client Components**: Choose where code runs
- **Built-in optimizations**: Automatic code splitting, image optimization
- **Multiple rendering strategies**: SSR, SSG, ISR, CSR
- **API Routes**: Backend endpoints in the same project

### 2. App Router vs Pages Router

**App Router** (Next.js 13+, recommended):
- Located in `app/` directory
- Uses React Server Components by default
- Supports layouts, loading, and error UI
- Server Actions for mutations
- Streaming and Suspense support

**Pages Router** (Legacy):
- Located in `pages/` directory
- All components are Client Components
- Uses `getServerSideProps`, `getStaticProps`
- Still supported but not recommended for new projects

---

## App Router Deep Dive

### File Conventions

```
app/
├── layout.tsx        # Shared layout (required at root)
├── page.tsx          # Route UI (makes route publicly accessible)
├── loading.tsx       # Loading UI (automatic with Suspense)
├── error.tsx         # Error UI (error boundary)
├── not-found.tsx     # 404 UI
├── template.tsx      # Re-rendered layout (unlike layout.tsx)
└── route.ts          # API endpoint
```

### Route Groups

Organize routes without affecting URL structure:

```
app/
├── (marketing)/      # Route group (not in URL)
│   ├── about/
│   └── contact/
├── (shop)/
│   ├── products/
│   └── cart/
└── layout.tsx        # Root layout
```

Both `/about` and `/products` work, but you can have different layouts.

### Parallel Routes

Render multiple pages simultaneously:

```
app/
├── @team/           # Named slot
│   └── page.tsx
├── @analytics/      # Named slot
│   └── page.tsx
└── layout.tsx       # Uses both slots
```

```tsx
// layout.tsx
export default function Layout({
  children,
  team,
  analytics,
}: {
  children: React.ReactNode;
  team: React.ReactNode;
  analytics: React.ReactNode;
}) {
  return (
    <>
      {children}
      {team}
      {analytics}
    </>
  );
}
```

### Intercepting Routes

Intercept navigation to show modals:

```
app/
├── photos/
│   ├── [id]/
│   │   └── page.tsx         # /photos/123
│   └── (.)[id]/
│       └── page.tsx         # Intercepts /photos/123
```

---

## Rendering Strategies

### Server Components (Default)

**Benefits**:
- Smaller client bundle
- Direct database/API access
- Better SEO
- Improved security (API keys safe)

**Limitations**:
- No hooks (`useState`, `useEffect`)
- No browser APIs
- Cannot handle events

```tsx
// Server Component
import { db } from '@/lib/db';

export default async function UsersPage() {
  const users = await db.user.findMany();
  return <UserList users={users} />;
}
```

### Client Components

Mark with `'use client'` at the top:

```tsx
'use client';

import { useState } from 'react';

export function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```

**When to use Client Components**:
- Need React hooks
- Browser APIs (localStorage, etc.)
- Event handlers
- State management
- Third-party libraries that use hooks

### Composition Pattern

Keep most code on the server:

```tsx
// ❌ Bad: Entire page is client-side
'use client';

export default function Page() {
  const [state, setState] = useState();
  return (
    <div>
      <Header />
      <InteractiveWidget state={state} setState={setState} />
      <Footer />
    </div>
  );
}
```

```tsx
// ✅ Good: Only interactive part is client-side
import { Header } from '@/components/header'; // Server Component
import { Footer } from '@/components/footer'; // Server Component
import { InteractiveWidget } from './widget'; // Client Component

export default function Page() {
  return (
    <div>
      <Header />
      <InteractiveWidget />
      <Footer />
    </div>
  );
}
```

---

## Data Fetching Patterns

### Server Component Data Fetching

```tsx
// Fetch with cache
async function getProducts() {
  const res = await fetch('https://api.example.com/products', {
    next: { revalidate: 3600 }, // Cache for 1 hour
  });
  return res.json();
}

// Fetch without cache
async function getLiveData() {
  const res = await fetch('https://api.example.com/live', {
    cache: 'no-store',
  });
  return res.json();
}

// Database query
async function getUsers() {
  return await prisma.user.findMany();
}

export default async function Page() {
  const [products, data, users] = await Promise.all([
    getProducts(),
    getLiveData(),
    getUsers(),
  ]);

  return <div>{/* Render data */}</div>;
}
```

### Parallel Data Fetching

```tsx
// ❌ Slow: Sequential
export default async function Page() {
  const user = await getUser();
  const posts = await getPosts(user.id); // Waits for user
  return <div>{/* ... */}</div>;
}

// ✅ Fast: Parallel
export default async function Page() {
  const userPromise = getUser();
  const postsPromise = getPosts();

  const [user, posts] = await Promise.all([userPromise, postsPromise]);
  return <div>{/* ... */}</div>;
}
```

### Streaming with Suspense

```tsx
import { Suspense } from 'react';

async function SlowComponent() {
  await new Promise(resolve => setTimeout(resolve, 3000));
  return <div>Slow data loaded!</div>;
}

export default function Page() {
  return (
    <div>
      <h1>Instant content</h1>
      <Suspense fallback={<div>Loading...</div>}>
        <SlowComponent />
      </Suspense>
    </div>
  );
}
```

---

## Caching & Performance

### Caching Layers

Next.js has 4 caching mechanisms:

1. **Request Memoization**: Deduplicates identical requests in a render pass
2. **Data Cache**: Persists fetch results across requests
3. **Full Route Cache**: Caches rendered pages
4. **Router Cache**: Client-side cache of visited routes

### Revalidation Strategies

**Time-based revalidation**:
```tsx
// Revalidate every 60 seconds
export const revalidate = 60;

// Or per-fetch
fetch('...', { next: { revalidate: 60 } });
```

**On-demand revalidation**:
```tsx
import { revalidatePath, revalidateTag } from 'next/cache';

// Revalidate specific path
export async function updateProduct(id: string) {
  await db.product.update({ where: { id }, data: {...} });
  revalidatePath('/products');
  revalidatePath(`/products/${id}`);
}

// Revalidate by tag
fetch('...', { next: { tags: ['products'] } });
revalidateTag('products'); // Revalidates all tagged fetches
```

### Opt-out of Caching

```tsx
// Entire route
export const dynamic = 'force-dynamic';
export const revalidate = 0;

// Single fetch
fetch('...', { cache: 'no-store' });
```

---

## Authentication & Security

### NextAuth.js v5 Setup

```tsx
// lib/auth.ts
import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: {},
        password: {},
      },
      authorize: async (credentials) => {
        // Verify credentials
        const user = await verifyUser(credentials);
        return user;
      },
    }),
  ],
  callbacks: {
    jwt: async ({ token, user }) => {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    session: async ({ session, token }) => {
      session.user.id = token.id;
      return session;
    },
  },
});
```

### Middleware for Protection

```tsx
// middleware.ts
import { auth } from '@/lib/auth';

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const isProtectedRoute = req.nextUrl.pathname.startsWith('/dashboard');

  if (isProtectedRoute && !isLoggedIn) {
    return Response.redirect(new URL('/login', req.url));
  }
});

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
```

### Checking Auth in Components

```tsx
// Server Component
import { auth } from '@/lib/auth';

export default async function Page() {
  const session = await auth();

  if (!session) {
    redirect('/login');
  }

  return <div>Protected content for {session.user.email}</div>;
}
```

```tsx
// Client Component
'use client';

import { useSession } from 'next-auth/react';

export function UserMenu() {
  const { data: session, status } = useSession();

  if (status === 'loading') return <div>Loading...</div>;
  if (!session) return <div>Not logged in</div>;

  return <div>Welcome, {session.user.email}</div>;
}
```

---

## Database Integration

### Prisma Setup

**Schema definition**:
```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  posts     Post[]
  createdAt DateTime @default(now())

  @@index([email])
}

model Post {
  id        String   @id @default(cuid())
  title     String
  content   String
  published Boolean  @default(false)
  author    User     @relation(fields: [authorId], references: [id])
  authorId  String
  createdAt DateTime @default(now())

  @@index([authorId])
  @@index([published])
}
```

**Client singleton**:
```tsx
// lib/prisma.ts
import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: ['query'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
```

**CRUD Operations**:
```tsx
// Create
const user = await prisma.user.create({
  data: {
    email: 'user@example.com',
    posts: {
      create: [
        { title: 'Post 1', content: '...' },
      ],
    },
  },
});

// Read
const users = await prisma.user.findMany({
  where: { email: { contains: '@example.com' } },
  include: { posts: true },
  orderBy: { createdAt: 'desc' },
  take: 10,
});

// Update
const user = await prisma.user.update({
  where: { id: '...' },
  data: { email: 'newemail@example.com' },
});

// Delete
await prisma.user.delete({
  where: { id: '...' },
});
```

---

## Form Handling

### Server Actions

Server Actions are async functions that run on the server:

```tsx
// lib/actions/posts.ts
'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const postSchema = z.object({
  title: z.string().min(1).max(100),
  content: z.string().min(1),
});

export async function createPost(formData: FormData) {
  const data = {
    title: formData.get('title'),
    content: formData.get('content'),
  };

  const validated = postSchema.parse(data);

  const post = await prisma.post.create({
    data: validated,
  });

  revalidatePath('/posts');
  return { success: true, id: post.id };
}
```

**Usage in Client Components**:
```tsx
'use client';

import { createPost } from '@/lib/actions/posts';
import { useFormState, useFormStatus } from 'react-dom';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending}>
      {pending ? 'Creating...' : 'Create Post'}
    </button>
  );
}

export function CreatePostForm() {
  const [state, formAction] = useFormState(createPost, null);

  return (
    <form action={formAction}>
      <input name="title" required />
      <textarea name="content" required />
      <SubmitButton />
    </form>
  );
}
```

### React Hook Form + Zod

```tsx
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  content: z.string().min(10, 'Content must be at least 10 characters'),
});

type FormData = z.infer<typeof schema>;

export function PostForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    const result = await createPost(data);
    if (result.success) {
      // Handle success
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register('title')} />
      {errors.title && <p>{errors.title.message}</p>}

      <textarea {...register('content')} />
      {errors.content && <p>{errors.content.message}</p>}

      <button type="submit" disabled={isSubmitting}>
        Submit
      </button>
    </form>
  );
}
```

---

## Error Handling

### Error Boundaries

```tsx
// app/error.tsx
'use client';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log to error reporting service
    console.error(error);
  }, [error]);

  return (
    <div>
      <h2>Something went wrong!</h2>
      <button onClick={() => reset()}>Try again</button>
    </div>
  );
}
```

### Global Error Handling

```tsx
// app/global-error.tsx
'use client';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html>
      <body>
        <h2>Global error occurred!</h2>
        <button onClick={() => reset()}>Try again</button>
      </body>
    </html>
  );
}
```

### Not Found Pages

```tsx
// app/not-found.tsx
import Link from 'next/link';

export default function NotFound() {
  return (
    <div>
      <h2>Not Found</h2>
      <p>Could not find requested resource</p>
      <Link href="/">Return Home</Link>
    </div>
  );
}
```

Trigger programmatically:
```tsx
import { notFound } from 'next/navigation';

export default async function Page({ params }) {
  const post = await getPost(params.id);

  if (!post) {
    notFound();
  }

  return <div>{post.title}</div>;
}
```

---

## Production Best Practices

### 1. Environment Variables

```env
# .env.local (development)
DATABASE_URL="postgresql://..."
NEXTAUTH_SECRET="dev-secret"
NEXT_PUBLIC_API_URL="http://localhost:3000/api"
```

- Prefix with `NEXT_PUBLIC_` to expose to browser
- Never commit `.env.local`
- Use `.env.example` for documentation

### 2. Image Optimization

```tsx
import Image from 'next/image';

// Remote images (configure in next.config.js)
<Image
  src="https://example.com/image.jpg"
  alt="Description"
  width={500}
  height={300}
  priority // for above-the-fold images
/>

// Local images
import logo from '@/public/logo.png';
<Image src={logo} alt="Logo" />
```

### 3. Font Optimization

```tsx
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.className}>
      <body>{children}</body>
    </html>
  );
}
```

### 4. Metadata & SEO

```tsx
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    template: '%s | My App',
    default: 'My App',
  },
  description: 'My app description',
  openGraph: {
    title: 'My App',
    description: 'My app description',
    images: ['/og-image.jpg'],
  },
};
```

### 5. Bundle Analysis

```bash
npm install @next/bundle-analyzer

# next.config.js
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

module.exports = withBundleAnalyzer(nextConfig);

# Run
ANALYZE=true npm run build
```

### 6. Performance Monitoring

```tsx
// app/layout.tsx
import { SpeedInsights } from '@vercel/speed-insights/next';
import { Analytics } from '@vercel/analytics/react';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
```

### 7. Security Headers

```js
// next.config.js
module.exports = {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
        ],
      },
    ];
  },
};
```

### 8. Testing

```tsx
// __tests__/page.test.tsx
import { render, screen } from '@testing-library/react';
import Page from '@/app/page';

describe('Page', () => {
  it('renders heading', () => {
    render(<Page />);
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toBeInTheDocument();
  });
});
```

---

## Advanced Patterns

### Incremental Static Regeneration (ISR)

```tsx
export const revalidate = 60; // Revalidate every 60 seconds

export default async function Page() {
  const posts = await getPosts();
  return <PostList posts={posts} />;
}
```

### Partial Prerendering (Experimental)

Combine static and dynamic content:

```tsx
import { Suspense } from 'react';

export default function Page() {
  return (
    <div>
      <StaticHeader /> {/* Prerendered */}
      <Suspense fallback={<Skeleton />}>
        <DynamicContent /> {/* Server-rendered on request */}
      </Suspense>
      <StaticFooter /> {/* Prerendered */}
    </div>
  );
}
```

### Middleware Chaining

```tsx
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // 1. Authentication check
  const token = request.cookies.get('token');

  if (!token && request.nextUrl.pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // 2. Rate limiting
  const ip = request.ip || 'unknown';
  // Check rate limit...

  // 3. Logging
  console.log(`${request.method} ${request.url}`);

  // 4. Add custom headers
  const response = NextResponse.next();
  response.headers.set('x-custom-header', 'value');

  return response;
}
```

---

## Summary

You now have comprehensive knowledge of:

✅ Next.js App Router architecture
✅ Server vs Client Components
✅ Data fetching and caching strategies
✅ Authentication with NextAuth.js
✅ Database integration with Prisma
✅ Form handling with Server Actions
✅ Error handling and loading states
✅ Production optimization techniques
✅ Security best practices
✅ Performance monitoring

## Next Steps

1. Build projects using these patterns
2. Read official Next.js documentation for latest features
3. Study the source code in this repository
4. Experiment with different rendering strategies
5. Deploy to production and monitor performance

**Remember**: The best way to master Next.js is to build real applications and learn from production challenges.
