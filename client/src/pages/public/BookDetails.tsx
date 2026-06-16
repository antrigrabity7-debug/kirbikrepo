import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Heart, BookOpen } from 'lucide-react';
import api from '../../lib/axios';
import { useAuthStore } from '../../stores/authStore';
import type { Book } from '../../types';
import { getBookCover } from '../../lib/utils';
import { Button } from '../../components/ui/Button';
import { BookCard } from '../../components/features/BookCard';
import { PageLoader } from '../../components/ui/Spinner';
import { useState } from 'react';
import { Badge } from '../../components/ui/Badge';
import { useSEO } from '../../hooks/useSEO';
import { AdComponent } from '../../components/features/AdComponent';

export default function BookDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuthStore();
  const [expanded, setExpanded] = useState(false);
  const [selectedCover, setSelectedCover] = useState<string | null>(null);

  const { data: book, isLoading } = useQuery({
    queryKey: ['book', slug],
    queryFn: async () => {
      const { data } = await api.get(`/books/${slug}`);
      return data.data as Book;
    },
    enabled: !!slug,
  });

  useSEO({
    title: book ? `${book.title} | KIRBIK` : 'Book Details | KIRBIK',
    description: book ? book.description.substring(0, 160) : 'Read books online on Kirbik.',
    ogType: 'book',
    ogImage: book?.coverUrl ? getBookCover(book.coverUrl) : undefined,
    jsonLd: book ? {
      "@context": "https://schema.org",
      "@type": "Book",
      "name": book.title,
      "author": {
        "@type": "Person",
        "name": book.author
      },
      "image": book.coverUrl ? getBookCover(book.coverUrl) : undefined,
      "description": book.description
    } : undefined
  });

  const { data: relatedBooks } = useQuery({
    queryKey: ['books', 'related', book?.category?.slug],
    queryFn: async () => {
      const { data } = await api.get(`/books?category=${book!.category!.slug}&limit=4`);
      return (data.data.books as Book[]).filter((b) => b.slug !== slug);
    },
    enabled: !!book?.category?.slug,
  });

  const { data: wishlist } = useQuery({
    queryKey: ['wishlist'],
    queryFn: async () => {
      const { data } = await api.get('/wishlist');
      return data.data as { bookId: string }[];
    },
    enabled: isAuthenticated,
  });

  const { data: libraryBooks } = useQuery({
    queryKey: ['library-books'],
    queryFn: async () => {
      const { data } = await api.get('/orders');
      const orders = data.data as any[];
      return orders
        ?.filter((o) => o.status === 'COMPLETED')
        .flatMap((o) => o.orderItems.map((item: any) => item.book?.id))
        .filter(Boolean) || [];
    },
    enabled: isAuthenticated,
  });

  const addToLibraryMutation = useMutation({
    mutationFn: async () => {
      await api.post('/orders/add-to-library', { bookId: book!.id });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['library-books'] });
      toast.success('Book added to your library!');
    },
    onError: () => {
      toast.error('Failed to add book to library.');
    },
  });


  const wishlistMutation = useMutation({
    mutationFn: async (action: 'add' | 'remove') => {
      if (action === 'remove') {
        await api.delete(`/wishlist/${book!.id}`);
      } else {
        await api.post('/wishlist', { bookId: book!.id });
      }
      return action;
    },
    onSuccess: (action) => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
      toast.success(action === 'remove' ? 'Removed from wishlist' : 'Added to wishlist');
    },
  });

  if (isLoading) return <PageLoader />;
  if (!book) return <div className="p-8 text-center">Book not found</div>;

  const inWishlist = wishlist?.some((w) => w.bookId === book.id);
  const words = book.description ? book.description.split(/\s+/) : [];
  const isLongDescription = words.length > 30;
  const displayDescription = expanded || !isLongDescription
    ? book.description
    : words.slice(0, 30).join(' ') + '...';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
      <div className="grid gap-8 lg:grid-cols-2 items-start">
        <div className="flex flex-col items-center gap-4">
          <div className="overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800 max-w-sm w-full aspect-[2/3] shadow-md flex items-center justify-center p-2">
            <img 
              src={selectedCover || getBookCover(book.coverUrl)} 
              alt={book.title} 
              className="w-full h-full object-contain max-h-[400px] rounded-xl" 
            />
          </div>
          
          {(book.coverUrl2 || book.coverUrl3) && (
            <div className="flex gap-3 justify-center mt-2">
              <button 
                onClick={() => setSelectedCover(getBookCover(book.coverUrl))}
                className={`w-16 h-20 rounded-lg overflow-hidden border-2 bg-slate-100 dark:bg-slate-800 p-0.5 transition-all ${
                  (selectedCover === null || selectedCover === getBookCover(book.coverUrl)) 
                    ? 'border-brand-500 scale-105 shadow-sm' 
                    : 'border-transparent opacity-75 hover:opacity-100'
                }`}
              >
                <img src={getBookCover(book.coverUrl)} alt="Cover 1" className="w-full h-full object-cover rounded-md" />
              </button>
              
              {book.coverUrl2 && (
                <button 
                  onClick={() => setSelectedCover(getBookCover(book.coverUrl2))}
                  className={`w-16 h-20 rounded-lg overflow-hidden border-2 bg-slate-100 dark:bg-slate-800 p-0.5 transition-all ${
                    selectedCover === getBookCover(book.coverUrl2)
                      ? 'border-brand-500 scale-105 shadow-sm' 
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={getBookCover(book.coverUrl2)} alt="Cover 2" className="w-full h-full object-cover rounded-md" />
                </button>
              )}

              {book.coverUrl3 && (
                <button 
                  onClick={() => setSelectedCover(getBookCover(book.coverUrl3))}
                  className={`w-16 h-20 rounded-lg overflow-hidden border-2 bg-slate-100 dark:bg-slate-800 p-0.5 transition-all ${
                    selectedCover === getBookCover(book.coverUrl3)
                      ? 'border-brand-500 scale-105 shadow-sm' 
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={getBookCover(book.coverUrl3)} alt="Cover 3" className="w-full h-full object-cover rounded-md" />
                </button>
              )}
            </div>
          )}
        </div>
        <div>
          <div className="flex items-center gap-3">
            {book.category && (
              <span className="text-sm font-medium text-brand-600">{book.category.name}</span>
            )}
            {book.language && (
              <Badge variant={book.language.toUpperCase() === 'ENGLISH' ? 'info' : book.language.toUpperCase() === 'HINDI' ? 'warning' : 'success'}>
                {book.language.toUpperCase() === 'BENGALI' ? 'BANGLA' : book.language.toUpperCase()}
              </Badge>
            )}
          </div>
          <h1 className="mt-2 text-3xl font-bold text-slate-900 dark:text-slate-100">{book.title}</h1>
          <p className="mt-2 text-lg text-slate-500">by {book.author}</p>
          <div className="mt-6">
            <p className="leading-relaxed text-slate-600 dark:text-slate-300 inline">
              {displayDescription}
            </p>
            {isLongDescription && (
              <button
                onClick={() => setExpanded(!expanded)}
                className="ml-2 font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 hover:underline inline-block focus:outline-none"
              >
                {expanded ? 'Read Less' : 'Read More'}
              </button>
            )}
          </div>

          <div className="mt-8 flex flex-wrap gap-4">
            {isAuthenticated ? (
              <>
                {libraryBooks?.includes(book.id) ? (
                  <Button
                    variant="primary"
                    size="lg"
                    className="gap-2"
                    onClick={() => navigate(`/reader/${book.id}`)}
                  >
                    <BookOpen className="h-5 w-5" /> Read Book
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="lg"
                    className="gap-2"
                    loading={addToLibraryMutation.isPending}
                    onClick={() => addToLibraryMutation.mutate()}
                  >
                    <BookOpen className="h-5 w-5" /> Add to Library
                  </Button>
                )}
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => wishlistMutation.mutate(inWishlist ? 'remove' : 'add')}
                  loading={wishlistMutation.isPending}
                  className="gap-2"
                >
                  <Heart className={`h-5 w-5 ${inWishlist ? 'fill-red-500 text-red-500' : ''}`} />
                  {inWishlist ? 'In Wishlist' : 'Add to Wishlist'}
                </Button>
              </>
            ) : (
              <Button
                size="lg"
                onClick={() => navigate('/login', { state: { from: `/books/${slug}` } })}
                className="gap-2"
              >
                Login to Add to Library
              </Button>
            )}
          </div>
        </div>
      </div>
      
      {/* Responsive Display Ad Banner */}
      <div className="my-8">
        <AdComponent type="display" />
      </div>

      {relatedBooks && relatedBooks.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 flex items-center gap-2 text-2xl font-bold">
            <BookOpen className="h-6 w-6" /> Related Books
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {relatedBooks.map((b) => (
              <BookCard key={b.id} book={b} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
