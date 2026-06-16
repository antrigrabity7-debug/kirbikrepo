import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import type { Category } from '../../types';

interface FilterSidebarProps {
  categories: Category[];
  filters: {
    category: string;
    minPrice: string;
    maxPrice: string;
    language: string;
    sort: string;
    order: string;
  };
  onChange: (filters: FilterSidebarProps['filters']) => void;
  onReset: () => void;
}

export function FilterSidebar({ categories, filters, onChange, onReset }: FilterSidebarProps) {
  return (
    <aside className="space-y-6 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800/50">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-slate-900 dark:text-slate-100">Filters</h3>
        <Button variant="ghost" size="sm" onClick={onReset}>
          Reset
        </Button>
      </div>

      <Select
        label="Category"
        value={filters.category}
        onChange={(e) => onChange({ ...filters, category: e.target.value })}
        options={[
          { value: '', label: 'All Categories' },
          ...categories.map((c) => ({ value: c.slug, label: c.name })),
        ]}
      />

      <Select
        label="Language"
        value={filters.language}
        onChange={(e) => onChange({ ...filters, language: e.target.value })}
        options={[
          { value: 'ALL', label: 'All Languages' },
          { value: 'ENGLISH', label: 'English' },
          { value: 'BENGALI', label: 'Bangla' },
          { value: 'HINDI', label: 'Hindi' },
        ]}
      />

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Min Price"
          type="number"
          placeholder="0"
          value={filters.minPrice}
          onChange={(e) => onChange({ ...filters, minPrice: e.target.value })}
        />
        <Input
          label="Max Price"
          type="number"
          placeholder="9999"
          value={filters.maxPrice}
          onChange={(e) => onChange({ ...filters, maxPrice: e.target.value })}
        />
      </div>

      <Select
        label="Sort By"
        value={filters.sort}
        onChange={(e) => onChange({ ...filters, sort: e.target.value })}
        options={[
          { value: 'createdAt', label: 'Newest' },
          { value: 'title', label: 'Title' },
          { value: 'price', label: 'Price' },
          { value: 'author', label: 'Author' },
        ]}
      />

      <Select
        label="Order"
        value={filters.order}
        onChange={(e) => onChange({ ...filters, order: e.target.value })}
        options={[
          { value: 'desc', label: 'Descending' },
          { value: 'asc', label: 'Ascending' },
        ]}
      />
    </aside>
  );
}
