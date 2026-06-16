import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../lib/axios';
import type { Book, Category } from '../../types';
import { HeroBanner } from '../../components/features/HeroBanner';
import { BookCard } from '../../components/features/BookCard';
import { CategoryCard } from '../../components/features/CategoryCard';
import { BookCardSkeleton } from '../../components/ui/Skeleton';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useSEO } from '../../hooks/useSEO';
import { useAuthStore } from '../../stores/authStore';
import { AdComponent } from '../../components/features/AdComponent';

function BookSection({
  title,
  books,
  loading,
  wishlist,
  onWishlist,
}: {
  title: string;
  books: Book[];
  loading: boolean;
  wishlist?: { bookId: string }[];
  onWishlist?: (id: string) => void;
}) {
  return (
    <section className="py-8">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{title}</h2>
        <Link to="/books" className="flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700">
          View All <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="flex gap-4 overflow-x-auto pb-4 snap-x scrollbar-none sm:grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:overflow-visible sm:pb-0">
        {loading
          ? Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="w-[150px] min-w-[150px] flex-shrink-0 sm:w-auto sm:min-w-0">
                <BookCardSkeleton key={i} />
              </div>
            ))
          : books.map((book, i) => (
              <motion.div
                key={book.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="w-[150px] min-w-[150px] flex-shrink-0 snap-start sm:w-auto sm:min-w-0"
              >
                <BookCard
                  book={book}
                  inWishlist={wishlist?.some((w) => w.bookId === book.id)}
                  onWishlist={onWishlist}
                />
              </motion.div>
            ))}
      </div>
    </section>
  );
}

const testimonials = [
  { name: 'Sarah M.', text: 'Kirbik has transformed how I discover new books. The collection is incredible!', rating: 5 },
  { name: 'James K.', text: 'Best e-book platform I have used. Smooth reading experience and great prices.', rating: 5 },
  { name: 'Priya S.', text: 'Love the curated categories and instant access to my library after purchase.', rating: 4 },
];

export default function HomePage() {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuthStore();

  useSEO({
    title: 'KIRBIK | Read Books Online',
    description: 'Read high-quality books online on Kirbik. Discover featured books, trending novels, and a vast collection of e-books in multiple languages.',
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "name": "KIRBIK",
        "url": "https://kirbik.com",
        "potentialAction": {
          "@type": "SearchAction",
          "target": "https://kirbik.com/search?q={search_term_string}",
          "query-input": "required name=search_term_string"
        }
      }
    ]
  });

  const { data: booksData, isLoading: booksLoading } = useQuery({
    queryKey: ['books', 'home'],
    queryFn: async () => {
      const { data } = await api.get('/books?limit=10&sort=createdAt&order=desc');
      return data.data.books as Book[];
    },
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

  const books = booksData || [];
  const featured = books.slice(0, 5);
  const trending = books.slice(0, 5);
  const newReleases = books.slice(0, 5);

  const handleWishlistToggle = isAuthenticated
    ? (id: string) => wishlistMutation.mutate(id)
    : undefined;

  return (
    <div className="mx-auto max-w-7xl px-4 md:px-6">
      <div className="py-8">
        <HeroBanner />
      </div>

      <BookSection
        title="Trending Now"
        books={trending}
        loading={booksLoading}
        wishlist={wishlist}
        onWishlist={handleWishlistToggle}
      />
      <BookSection
        title="Featured Books"
        books={featured}
        loading={booksLoading}
        wishlist={wishlist}
        onWishlist={handleWishlistToggle}
      />
      <BookSection
        title="New Releases"
        books={newReleases}
        loading={booksLoading}
        wishlist={wishlist}
        onWishlist={handleWishlistToggle}
      />

      <section className="py-8">
        <h2 className="mb-6 text-2xl font-bold text-slate-900 dark:text-slate-100">Browse Categories</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {(categories || []).map((cat) => (
            <CategoryCard key={cat.id} category={cat} />
          ))}
        </div>
      </section>

      <section className="py-8">
        <h2 className="mb-6 text-2xl font-bold text-slate-900 dark:text-slate-100">What Readers Say</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <div key={t.name} className="glass rounded-xl p-6">
              <div className="mb-3 flex gap-1">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-slate-600 dark:text-slate-300">&ldquo;{t.text}&rdquo;</p>
              <p className="mt-3 font-medium text-slate-900 dark:text-slate-100">— {t.name}</p>
            </div>
          ))}
        </div>
      </section>

      <AdComponent type="multiplex" />

      <section className="my-12 rounded-2xl gradient-brand p-8 text-center text-white md:p-12">
        <h2 className="text-2xl font-bold md:text-3xl">Stay Updated</h2>
        <p className="mt-2 text-white/80">Subscribe to our newsletter for new releases and exclusive deals.</p>
        <form className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row" onSubmit={(e) => e.preventDefault()}>
          <Input type="email" placeholder="Enter your email" className="flex-1 bg-white/10 text-white placeholder:text-white/60" />
          <Button variant="secondary">Subscribe</Button>
        </form>
      </section>
    </div>
  );
}
