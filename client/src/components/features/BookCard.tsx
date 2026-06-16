import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import type { Book } from '../../types';
import { formatPrice, getBookCover } from '../../lib/utils';
import { Badge } from '../ui/Badge';

interface BookCardProps {
  book: Book;
  onWishlist?: (bookId: string) => void;
  inWishlist?: boolean;
}

export function BookCard({ book, onWishlist, inWishlist }: BookCardProps) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="group relative flex flex-col h-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-lg dark:border-slate-700 dark:bg-slate-800/50"
    >
      <Link to={`/books/${book.slug}`} className="flex flex-col h-full">
        <div className="relative aspect-[2/3] overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
          <img
            src={getBookCover(book.coverUrl)}
            alt={book.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {book.category && (
            <Badge className="absolute left-2 top-2">{book.category.name}</Badge>
          )}
          {book.language && (
            <Badge
              variant={
                book.language.toUpperCase() === 'ENGLISH'
                  ? 'info'
                  : book.language.toUpperCase() === 'HINDI'
                  ? 'warning'
                  : 'success'
              }
              className="absolute left-2 bottom-2 bg-black/60 text-white border-none backdrop-blur-[2px]"
            >
              {book.language.toUpperCase() === 'BENGALI' ? 'BANGLA' : book.language.toUpperCase()}
            </Badge>
          )}
        </div>
        <div className="flex flex-col flex-1 p-4 justify-between">
          <div>
            <h3 className="line-clamp-2 text-sm md:text-base font-semibold text-slate-900 dark:text-slate-100 min-h-[2.5rem] md:min-h-[3rem]">
              {book.title}
            </h3>
            <p className="mt-1 text-xs md:text-sm text-slate-500 truncate">{book.author}</p>
          </div>
          <p className="mt-2 text-base md:text-lg font-bold text-brand-600 dark:text-brand-400">{formatPrice(book.price)}</p>
        </div>
      </Link>
      {onWishlist && (
        <button
          onClick={(e) => {
            e.preventDefault();
            onWishlist(book.id);
          }}
          className="absolute right-2 top-2 rounded-full bg-white/90 p-2 shadow-md backdrop-blur-sm transition-colors hover:bg-white dark:bg-slate-900/90"
        >
          <Heart className={`h-4 w-4 ${inWishlist ? 'fill-red-500 text-red-500' : 'text-slate-400'}`} />
        </button>
      )}
    </motion.div>
  );
}
