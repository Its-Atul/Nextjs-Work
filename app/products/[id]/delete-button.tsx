'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { deleteProduct } from '@/lib/actions/products';
import { Button } from '@/components/ui/button';

export function DeleteProductButton({ productId }: { productId: string }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this product?')) {
      return;
    }

    setIsDeleting(true);

    const result = await deleteProduct(productId);

    if (result.success) {
      router.push('/products');
      router.refresh();
    } else {
      alert(result.error);
      setIsDeleting(false);
    }
  };

  return (
    <Button variant="danger" onClick={handleDelete} isLoading={isDeleting}>
      Delete
    </Button>
  );
}
