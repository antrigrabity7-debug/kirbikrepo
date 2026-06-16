import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Heart } from 'lucide-react';
import api from '../../lib/axios';
import type { Book } from '../../types';
import { UserPageHeader } from '../../components/layout/UserLayout';
import { BookCard } from '../../components/features/BookCard';
import { Button } from '../../components/ui/Button';

export default function WishlistPage() {
  const queryClient = useQueryClient();

  const { data: wishlist, isLoading } = useQuery({
    queryKey: ['wishlist'],
    queryFn: async () => {
      const { data } = await api.get('/wishlist');
      return data.data as { bookId: string; book: Book }[];
    },
  });

  const removeMutation = useMutation({
    mutationFn: (bookId: string) => api.delete(`/wishlist/${bookId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
      toast.success('Removed from wishlist');
    },
  });

  return (
    <div>
      <UserPageHeader title="Wishlist" description="Books you've saved for later." />
      {isLoading ? (
        <p className="text-slate-500">Loading...</p>
      ) : !wishlist?.length ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-12 text-center dark:border-slate-600">
          <Heart className="mx-auto mb-4 h-12 w-12 text-slate-300" />
          <p className="text-slate-500">Your wishlist is empty</p>
          <Link to="/books"><Button className="mt-4">Discover Books</Button></Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {wishlist.map((item) => (
            <BookCard
              key={item.bookId}
              book={item.book}
              inWishlist
              onWishlist={() => removeMutation.mutate(item.bookId)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
