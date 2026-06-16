import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../lib/axios';
import type { Book, Category } from '../../types';
import { FilterSidebar } from '../../components/features/FilterSidebar';
import { BookCard } from '../../components/features/BookCard';
import { BookCardSkeleton } from '../../components/ui/Skeleton';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { SlidersHorizontal } from 'lucide-react';
import { useSEO } from '../../hooks/useSEO';
import { useAuthStore } from '../../stores/authStore';
import { AdComponent } from '../../components/features/AdComponent';

export default function BooksPage() {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuthStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parseInt(searchParams.get('page') || '1', 10);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    language: searchParams.get('language') || 'ALL',
    sort: searchParams.get('sort') || 'createdAt',
    order: searchParams.get('order') || 'desc',
  });

  useSEO({
    title: 'Browse Books | KIRBIK',
    description: 'Explore the vast digital library of books on Kirbik. Find and read books in English, Bengali (Bangla), and Hindi.',
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await api.get('/categories');
      return data.data as Category[];
    },
  });

  const { data: wishlist } = useQuery({
    queryKey: ['wishlist'],
    queryFn: async () => {
      const { data } = await api.get('/wishlist');
      return data.data as { bookId: string }[];
    },
    enabled: isAuthenticated,
  });

  const wishlistMutation = useMutation({
    mutationFn: async (bookId: string) => {
      const inWishlist = wishlist?.some((w) => w.bookId === bookId);
      if (inWishlist) {
        await api.delete(`/wishlist/${bookId}`);
      } else {
        await api.post('/wishlist', { bookId });
      }
    },
    onSuccess: (_, bookId) => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
      const wasInWishlist = wishlist?.some((w) => w.bookId === bookId);
      toast.success(wasInWishlist ? 'Removed from wishlist' : 'Added to wishlist');
    },
  });

  const { data, isLoading } = useQuery({
    queryKey: ['books', filters, page],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: '12' });
      if (filters.category) params.set('category', filters.category);
      if (filters.minPrice) params.set('minPrice', filters.minPrice);
      if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
      if (filters.language) params.set('language', filters.language);
      params.set('sort', filters.sort);
      params.set('order', filters.order);
      const { data } = await api.get(`/books?${params}`);
      return data.data as { books: Book[]; pagination: { page: number; totalPages: number; total: number } };
    },
  });

  const applyFilters = (newFilters: typeof filters) => {
    setFilters(newFilters);
    setSearchParams({ page: '1', ...Object.fromEntries(Object.entries(newFilters).filter(([, v]) => v)) });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Browse Books</h1>
        <Button
          variant="outline"
          onClick={() => setMobileFiltersOpen(true)}
          className="flex items-center gap-2 lg:hidden w-full sm:w-auto justify-center"
        >
          <SlidersHorizontal className="h-4 w-4" /> Filter Books
        </Button>
      </div>

      <div className="flex flex-col gap-8 lg:flex-row">
        {/* Desktop Filter Sidebar (hidden on mobile) */}
        <div className="hidden lg:block lg:w-64 shrink-0">
          <FilterSidebar
            categories={categories || []}
            filters={filters}
            onChange={applyFilters}
            onReset={() => applyFilters({ category: '', minPrice: '', maxPrice: '', language: 'ALL', sort: 'createdAt', order: 'desc' })}
          />
        </div>

        {/* Mobile Filter Modal */}
        <Modal
          open={mobileFiltersOpen}
          onClose={() => setMobileFiltersOpen(false)}
          title="Filter Books"
          size="md"
        >
          <div className="py-2">
            <FilterSidebar
              categories={categories || []}
              filters={filters}
              onChange={(newFilters) => {
                applyFilters(newFilters);
                setMobileFiltersOpen(false);
              }}
              onReset={() => {
                applyFilters({ category: '', minPrice: '', maxPrice: '', language: 'ALL', sort: 'createdAt', order: 'desc' });
                setMobileFiltersOpen(false);
              }}
            />
          </div>
        </Modal>

        <div className="flex-1">
          <p className="mb-4 text-sm text-slate-500">{data?.pagination.total || 0} books found</p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4">
            {isLoading
              ? Array.from({ length: 8 }).map((_, i) => <BookCardSkeleton key={i} />)
              : data?.books.reduce<React.ReactNode[]>((acc, book, index) => {
                  acc.push(
                    <BookCard
                      key={book.id}
                      book={book}
                      inWishlist={wishlist?.some((w) => w.bookId === book.id)}
                      onWishlist={isAuthenticated ? (id) => wishlistMutation.mutate(id) : undefined}
                    />
                  );
                  // Inject in-feed ad after every 8 books in the grid
                  if ((index + 1) % 8 === 0 && index !== data.books.length - 1) {
                    acc.push(
                      <div key={`ad-${index}`} className="col-span-full my-2">
                        <AdComponent type="in-feed" />
                      </div>
                    );
                  }
                  return acc;
                }, [])}
          </div>
          {data && data.pagination.totalPages > 1 && (
            <div className="mt-8 flex justify-center gap-2">
              <Button
                variant="outline"
                disabled={page <= 1}
                onClick={() => setSearchParams({ ...Object.fromEntries(searchParams), page: String(page - 1) })}
              >
                Previous
              </Button>
              <span className="flex items-center px-4 text-sm">
                Page {page} of {data.pagination.totalPages}
              </span>
              <Button
                variant="outline"
                disabled={page >= data.pagination.totalPages}
                onClick={() => setSearchParams({ ...Object.fromEntries(searchParams), page: String(page + 1) })}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
