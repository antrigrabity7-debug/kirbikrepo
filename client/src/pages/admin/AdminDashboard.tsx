import { useQuery } from '@tanstack/react-query';
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { DollarSign, Users, BookOpen, ShoppingBag } from 'lucide-react';
import api from '../../lib/axios';
import type { AnalyticsData } from '../../types';
import { Card } from '../../components/ui/Card';
import { formatPrice } from '../../lib/utils';
import { PageLoader } from '../../components/ui/Spinner';

export default function AdminDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'analytics'],
    queryFn: async () => {
      const { data } = await api.get('/admin/analytics');
      return data.data as AnalyticsData;
    },
  });

  if (isLoading) return <PageLoader />;

  const stats = [
    { label: 'Total Revenue', value: formatPrice(data?.stats.totalRevenue || 0), icon: DollarSign, color: 'bg-green-100 text-green-600' },
    { label: 'Total Users', value: data?.stats.totalUsers || 0, icon: Users, color: 'bg-blue-100 text-blue-600' },
    { label: 'Total Books', value: data?.stats.totalBooks || 0, icon: BookOpen, color: 'bg-purple-100 text-purple-600' },
    { label: 'Total Orders', value: data?.stats.totalOrders || 0, icon: ShoppingBag, color: 'bg-orange-100 text-orange-600' },
  ];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Admin Dashboard</h1>
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <div className="flex items-center gap-4">
              <div className={`rounded-lg p-3 ${color}`}><Icon className="h-6 w-6" /></div>
              <div>
                <p className="text-2xl font-bold">{value}</p>
                <p className="text-sm text-slate-500">{label}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 font-semibold">Monthly Revenue</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data?.monthlyRevenue || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="revenue" stroke="#7c3aed" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <h3 className="mb-4 font-semibold">Monthly Orders</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data?.monthlyRevenue || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="orders" fill="#7c3aed" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}

export function AdminAnalyticsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'analytics'],
    queryFn: async () => {
      const { data } = await api.get('/admin/analytics');
      return data.data as AnalyticsData;
    },
  });

  if (isLoading) return <PageLoader />;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Analytics</h1>
      <div className="grid gap-6">
        <Card>
          <h3 className="mb-4 font-semibold">User Growth (Orders Trend)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={data?.monthlyRevenue || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="orders" stroke="#7c3aed" fill="#7c3aed33" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <h3 className="mb-4 font-semibold">Top Selling Books</h3>
          <div className="space-y-3">
            {data?.topBooks.map((book) => (
              <div key={book.id} className="flex items-center gap-4 rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                <img src={book.coverUrl || 'https://placehold.co/60x90'} alt={book.title} className="h-14 w-10 rounded object-cover" />
                <div>
                  <p className="font-medium">{book.title}</p>
                  <p className="text-sm text-slate-500">{book.author}</p>
                </div>
              </div>
            ))}
            {!data?.topBooks.length && <p className="text-slate-500">No sales data yet</p>}
          </div>
        </Card>
      </div>
    </div>
  );
}
