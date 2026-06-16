import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ExternalLink, BookOpen } from 'lucide-react';
import api from '../../lib/axios';
import type { Order } from '../../types';
import { UserPageHeader } from '../../components/layout/UserLayout';
import { getBookCover } from '../../lib/utils';
import { Button } from '../../components/ui/Button';

// Language badge config
const LANG_BADGE: Record<string, { label: string; color: string }> = {
  ENGLISH: { label: 'EN', color: 'bg-blue-500' },
  BENGALI: { label: 'BN', color: 'bg-green-600' },
  HINDI: { label: 'HI', color: 'bg-orange-500' },
};

/** Gets last read page from localStorage (written by ReaderPage) */
function getLastPage(bookId: string): number {
  try {
    const raw = localStorage.getItem(`reading_progress_${bookId}`);
    return raw ? parseInt(raw, 10) : 0;
  } catch {
    return 0;
  }
}

export default function LibraryPage() {
  const { data: orders } = useQuery({
    queryKey: ['orders'],
    queryFn: async () => {
      const { data } = await api.get('/orders');
      return data.data as Order[];
    },
  });

  const purchasedBooks = orders
    ?.filter((o) => o.status === 'COMPLETED')
    .flatMap((o) => o.orderItems.map((item) => item.book))
    .filter((book, i, arr) => arr.findIndex((b) => b.id === book.id) === i) || [];

  return (
    <div>
      <UserPageHeader title="My Library" description="Your purchased books ready to read." />
      {purchasedBooks.length === 0 ? (
        <div className="rounded-xl border border-slate-200 p-12 text-center dark:border-slate-700">
          <BookOpen className="mx-auto mb-4 h-12 w-12 text-slate-300 dark:text-slate-600" />
          <p className="font-semibold text-slate-500">Your library is empty.</p>
          <p className="mt-1 text-sm text-slate-400">Purchase a book to start reading.</p>
          <Link to="/books">
            <Button className="mt-5">Browse Books</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {purchasedBooks.map((book) => {
            const lastPage = getLastPage(book.id);
            const total = book.totalPages ?? 0;
            const progress = total > 0 ? Math.min(Math.round((lastPage / total) * 100), 100) : 0;
            const langKey = (book.language as string) || 'ENGLISH';
            const badge = LANG_BADGE[langKey] ?? LANG_BADGE['ENGLISH'];
            const hasStarted = lastPage > 0;

            return (
              <div
                key={book.id}
                className="group relative flex flex-col h-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all hover:shadow-lg hover:-translate-y-0.5 dark:border-slate-700 dark:bg-slate-800/50"
              >
                {/* Cover */}
                <div className="relative aspect-[2/3] overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                  <img
                    src={getBookCover(book.coverUrl)}
                    alt={book.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />

                  {/* Language badge */}
                  <span
                    className={`absolute top-2 left-2 ${badge.color} text-white text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-widest shadow`}
                  >
                    {badge.label}
                  </span>

                  {/* Progress overlay at bottom of cover (Netflix-style) */}
                  {hasStarted && (
                    <div className="absolute bottom-0 left-0 right-0">
                      {/* Dark gradient backing */}
                      <div className="h-10 bg-gradient-to-t from-black/70 to-transparent" />
                      <div className="absolute bottom-2 left-2 right-2">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] text-white/80 font-semibold">
                            {progress}% complete
                          </span>
                          {total > 0 && (
                            <span className="text-[10px] text-white/60">
                              p.{lastPage}/{total}
                            </span>
                          )}
                        </div>
                        {/* Progress track */}
                        <div className="h-1 w-full rounded-full bg-white/30 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-brand-500 transition-all duration-500"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex flex-col flex-1 p-3 justify-between">
                  <div>
                    <h3 className="line-clamp-2 text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                      {book.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500 truncate">{book.author}</p>
                  </div>

                  <div className="mt-3">
                    <Link to={`/reader/${book.id}`} className="block w-full">
                      <Button variant="primary" size="sm" className="w-full justify-center gap-1.5">
                        <ExternalLink className="h-3.5 w-3.5" />
                        {hasStarted ? 'Continue Reading' : 'Start Reading'}
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
