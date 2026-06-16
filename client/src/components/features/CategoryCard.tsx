import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import type { Category } from '../../types';

interface CategoryCardProps {
  category: Category;
  bookCount?: number;
}

export function CategoryCard({ category, bookCount }: CategoryCardProps) {
  return (
    <motion.div whileHover={{ scale: 1.02 }}>
      <Link
        to={`/books?category=${category.slug}`}
        className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-gradient-to-br from-brand-50 to-indigo-50 p-6 text-center transition-shadow hover:shadow-md dark:border-slate-700 dark:from-brand-900/20 dark:to-indigo-900/20"
      >
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-2xl text-white">
          {category.name.charAt(0)}
        </div>
        <h3 className="font-semibold text-slate-900 dark:text-slate-100">{category.name}</h3>
        {bookCount !== undefined && (
          <p className="mt-1 text-sm text-slate-500">{bookCount} books</p>
        )}
      </Link>
    </motion.div>
  );
}
