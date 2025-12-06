import { Suspense } from 'react';
import Link from 'next/link';
import { getProducts } from '@/lib/actions/products';
import { formatPrice, formatDate } from '@/lib/utils/format';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

async function ProductsList() {
  const products = await getProducts();

  if (products.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-gray-500 mb-4">No products found. Create your first product!</p>
          <Link href="/products/new">
            <Button>Add Product</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map((product) => (
        <Card key={product.id} className="hover:shadow-md transition-shadow">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-lg">{product.name}</CardTitle>
                <p className="text-sm text-gray-500 mt-1">{product.category}</p>
              </div>
              <span className="text-xl font-bold text-blue-600">
                {formatPrice(product.price)}
              </span>
            </div>
          </CardHeader>
          <CardContent>
            {product.description && (
              <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                {product.description}
              </p>
            )}
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500">
                Stock: <span className="font-medium text-gray-900">{product.quantity}</span>
              </span>
              <span className="text-gray-400">{formatDate(product.createdAt)}</span>
            </div>
            <div className="mt-4 flex gap-2">
              <Link href={`/products/${product.id}`} className="flex-1">
                <Button variant="secondary" className="w-full" size="sm">
                  View
                </Button>
              </Link>
              <Link href={`/products/${product.id}/edit`} className="flex-1">
                <Button className="w-full" size="sm">
                  Edit
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Products</h1>
          <p className="text-gray-500 mt-1">Manage your product inventory</p>
        </div>
        <Link href="/products/new">
          <Button>Add Product</Button>
        </Link>
      </div>

      <Suspense
        fallback={
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        }
      >
        <ProductsList />
      </Suspense>
    </div>
  );
}
