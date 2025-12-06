import Link from 'next/link';
import { auth } from '@/lib/config/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default async function Home() {
  const session = await auth();

  return (
    <div className="space-y-12">
      <section className="text-center space-y-6 py-12">
        <h1 className="text-5xl font-bold text-gray-900">
          Production-Level CRUD Application
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Built with Next.js 15, TypeScript, Prisma, PostgreSQL, and NextAuth.js
        </p>
        <div className="flex gap-4 justify-center">
          {session ? (
            <>
              <Link href="/dashboard">
                <Button size="lg">Go to Dashboard</Button>
              </Link>
              <Link href="/products">
                <Button size="lg" variant="secondary">
                  View Products
                </Button>
              </Link>
            </>
          ) : (
            <>
              <Link href="/auth/signup">
                <Button size="lg">Get Started</Button>
              </Link>
              <Link href="/auth/signin">
                <Button size="lg" variant="secondary">
                  Sign In
                </Button>
              </Link>
            </>
          )}
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Full CRUD Operations</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Complete Create, Read, Update, and Delete functionality with optimistic updates
              and real-time validation.
            </CardDescription>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Authentication</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Secure authentication with NextAuth.js v5, protected routes, and role-based
              access control.
            </CardDescription>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Type Safety</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              End-to-end type safety with TypeScript, Prisma, and Zod for runtime validation.
            </CardDescription>
          </CardContent>
        </Card>
      </section>

      <section>
        <Card>
          <CardHeader>
            <CardTitle>Features</CardTitle>
            <CardDescription>Everything you need for a production application</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700">
              <li>✓ Next.js 15 App Router</li>
              <li>✓ Server Actions & API Routes</li>
              <li>✓ Prisma ORM with PostgreSQL</li>
              <li>✓ NextAuth.js v5 Authentication</li>
              <li>✓ Zod Validation</li>
              <li>✓ React Hook Form</li>
              <li>✓ Tailwind CSS</li>
              <li>✓ TypeScript</li>
              <li>✓ Middleware Protection</li>
              <li>✓ Error Handling</li>
              <li>✓ Loading States</li>
              <li>✓ Production Ready</li>
            </ul>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
