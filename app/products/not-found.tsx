import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px]">
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Product Not Found</h2>
      <p className="text-gray-500 mb-6">The product you're looking for doesn't exist.</p>
      <Link href="/products">
        <Button>Back to Products</Button>
      </Link>
    </div>
  );
}
