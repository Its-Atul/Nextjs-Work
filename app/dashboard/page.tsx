import { Suspense } from 'react';
import Link from 'next/link';
import { auth } from '@/lib/config/auth';
import { getProducts } from '@/lib/actions/products';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

async function DashboardContent() {
  const session = await auth();
  const products = await getProducts();

  const stats = {
    totalProducts: products.length,
    totalValue: products.reduce((sum, p) => sum + p.price * p.quantity, 0),
    lowStock: products.filter((p) => p.quantity < 10).length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back, {session?.user?.name || session?.user?.email}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardDescription>Total Products</CardDescription>
            <CardTitle className="text-3xl">{stats.totalProducts}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Total Inventory Value</CardDescription>
            <CardTitle className="text-3xl">
              ${stats.totalValue.toFixed(2)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Low Stock Items</CardDescription>
            <CardTitle className="text-3xl">{stats.lowStock}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Manage your inventory</CardDescription>
        </CardHeader>
        <CardContent className="flex gap-4">
          <Link href="/products/new">
            <Button>Add New Product</Button>
          </Link>
          <Link href="/products">
            <Button variant="secondary">View All Products</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
