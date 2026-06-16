import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Heart, Library } from 'lucide-react';
import api from '../../lib/axios';
import type { Order } from '../../types';
import { UserPageHeader } from '../../components/layout/UserLayout';
import { Card } from '../../components/ui/Card';
import { formatPrice, formatDate } from '../../lib/utils';

export default function DashboardPage() {
  const { data: orders } = useQuery({
    queryKey: ['orders'],
    queryFn: async () => {
      const { data } = await api.get('/orders');
      return data.data as Order[];
    },
  });

  const { data: wishlist } = useQuery({
    queryKey: ['wishlist'],
    queryFn: async () => {
      const { data } = await api.get('/wishlist');
      return data.data;
    },
  });

  const purchased = orders?.filter((o) => o.status === 'COMPLETED') || [];
  const totalBooks = purchased.reduce((sum, o) => sum + o.orderItems.length, 0);

  const stats = [
    { label: 'Wishlist Items', value: wishlist?.length || 0, icon: Heart, color: 'text-red-500' },
    { label: 'Library Access', value: totalBooks, icon: Library, color: 'text-indigo-600' },
  ];

  return (
    <div>
      <UserPageHeader title="Dashboard" description="Welcome back! Here's your reading overview." />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <Card key={label} className="p-3 md:p-6">
            <div className="flex flex-col sm:flex-row items-center text-center sm:text-left gap-2 md:gap-4">
              <div className={`rounded-lg bg-slate-100 p-2.5 md:p-3 dark:bg-slate-800 ${color} shrink-0`}>
                <Icon className="h-5 w-5 md:h-6 md:w-6" />
              </div>
              <div>
                <p className="text-xl md:text-2xl font-bold">{value}</p>
                <p className="text-[10px] md:text-sm text-slate-500 line-clamp-1">{label}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <h2 className="mb-4 mt-8 text-lg font-semibold">Recent Purchases</h2>
      {purchased.length === 0 ? (
        <Card className="text-center text-slate-500">
          <p>No purchases yet.</p>
          <Link to="/books" className="mt-2 inline-block text-brand-600 hover:underline">Browse books</Link>
        </Card>
      ) : (
        <div className="space-y-3">
          {purchased.slice(0, 5).map((order) => (
            <Card key={order.id} className="flex items-center justify-between">
              <div>
                <p className="font-medium">{order.orderItems.map((i) => i.book.title).join(', ')}</p>
                <p className="text-sm text-slate-500">{formatDate(order.createdAt)}</p>
              </div>
              <span className="font-semibold text-brand-600">{formatPrice(order.amount)}</span>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
