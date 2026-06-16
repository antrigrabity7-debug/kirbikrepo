import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { BookOpen, Users, Award, Globe } from 'lucide-react';
import api from '../../lib/axios';
import type { Category, Book } from '../../types';
import { CategoryCard } from '../../components/features/CategoryCard';
import { BookCard } from '../../components/features/BookCard';
import { AdComponent } from '../../components/features/AdComponent';
import { useAuthStore } from '../../stores/authStore';
import toast from 'react-hot-toast';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 md:px-6">
      <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-100">About Kirbik</h1>
      <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
        Kirbik is your premier destination for digital books. We believe everyone deserves access to great literature,
        knowledge, and stories — anytime, anywhere.
      </p>

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        {[
          { icon: BookOpen, title: 'Vast Collection', desc: 'Thousands of e-books across every genre and category.' },
          { icon: Users, title: 'Community', desc: 'Join a growing community of passionate readers worldwide.' },
          { icon: Award, title: 'Quality', desc: 'Curated selection of top-rated and bestselling titles.' },
          { icon: Globe, title: 'Accessible', desc: 'Read on any device, anywhere with instant digital delivery.' },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="rounded-xl border border-slate-200 p-6 dark:border-slate-700">
            <Icon className="mb-3 h-8 w-8 text-brand-600" />
            <h3 className="font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
            <p className="mt-2 text-sm text-slate-500">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 md:px-6">
      <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-100">Contact Us</h1>
      <p className="mt-4 text-slate-600">Have questions? We&apos;d love to hear from you.</p>
      <form className="mt-8 space-y-4" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label className="mb-1 block text-sm font-medium">Name</label>
          <input className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-800" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Email</label>
          <input type="email" className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-800" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Message</label>
          <textarea rows={5} className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-800" />
        </div>
        <button type="submit" className="rounded-lg bg-brand-600 px-6 py-2 text-white hover:bg-brand-700">
          Send Message
        </button>
      </form>
    </div>
  );
}

export function CategoriesPage() {
  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await api.get('/categories');
      return data.data as Category[];
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 md:px-6">
      <h1 className="mb-8 text-3xl font-bold text-slate-900 dark:text-slate-100">All Categories</h1>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {(categories || []).map((cat) => (
          <CategoryCard key={cat.id} category={cat} />
        ))}
      </div>
    </div>
  );
}

export function SearchPage() {
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuthStore();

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

  const { data: results, isLoading } = useQuery({
    queryKey: ['search', q],
    queryFn: async () => {
      const { data } = await api.get(`/books/search?q=${encodeURIComponent(q)}`);
      return data.data as Book[];
    },
    enabled: !!q,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
      <h1 className="mb-6 text-2xl font-bold">
        Search results for &ldquo;{q}&rdquo;
      </h1>
      {isLoading ? (
        <p className="text-slate-500">Searching...</p>
      ) : results?.length === 0 ? (
        <p className="text-slate-500">No books found. Try a different search term.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {results?.reduce<React.ReactNode[]>((acc, book, index) => {
            acc.push(
              <BookCard
                key={book.id}
                book={book}
                inWishlist={wishlist?.some((w) => w.bookId === book.id)}
                onWishlist={isAuthenticated ? (id) => wishlistMutation.mutate(id) : undefined}
              />
            );
            // Inject search page in-feed ad after every 4 books in the search grid
            if ((index + 1) % 4 === 0 && index !== results.length - 1) {
              acc.push(
                <div key={`ad-${index}`} className="col-span-full my-4">
                  <AdComponent type="in-feed" />
                </div>
              );
            }
            return acc;
          }, [])}
        </div>
      )}
    </div>
  );
}
