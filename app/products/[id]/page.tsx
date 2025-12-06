import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getProduct } from '@/lib/actions/products';
import { formatPrice, formatDate } from '@/lib/utils/format';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DeleteProductButton } from './delete-button';

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    notFound();
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>
          <p className="text-gray-500 mt-1">{product.category}</p>
        </div>
        <div className="flex gap-2">
          <Link href={`/products/${product.id}/edit`}>
            <Button>Edit</Button>
          </Link>
          <DeleteProductButton productId={product.id} />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Product Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Price</p>
              <p className="text-2xl font-bold text-blue-600">{formatPrice(product.price)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Quantity in Stock</p>
              <p className="text-2xl font-bold text-gray-900">{product.quantity}</p>
            </div>
          </div>

          {product.description && (
            <div>
              <p className="text-sm text-gray-500 mb-2">Description</p>
              <p className="text-gray-700">{product.description}</p>
            </div>
          )}

          {product.imageUrl && (
            <div>
              <p className="text-sm text-gray-500 mb-2">Image</p>
              <img
                src={product.imageUrl}
                alt={product.name}
                className="rounded-lg max-w-md w-full h-64 object-cover"
              />
            </div>
          )}

          <div className="pt-4 border-t">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Created</span>
              <span className="text-gray-900">{formatDate(product.createdAt)}</span>
            </div>
            <div className="flex justify-between text-sm mt-2">
              <span className="text-gray-500">Last Updated</span>
              <span className="text-gray-900">{formatDate(product.updatedAt)}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
