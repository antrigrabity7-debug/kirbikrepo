import { useQuery } from '@tanstack/react-query';
import api from '../../lib/axios';
import type { Order } from '../../types';
import { UserPageHeader } from '../../components/layout/UserLayout';
import { DataTable } from '../../components/ui/DataTable';
import { Badge, statusBadge } from '../../components/ui/Badge';
import { formatPrice, formatDate } from '../../lib/utils';

export default function OrdersPage() {
  const { data: orders, isLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: async () => {
      const { data } = await api.get('/orders');
      return data.data as Order[];
    },
  });

  const columns = [
    {
      key: 'id',
      header: 'Order ID',
      render: (order: Order) => <span className="font-mono text-xs">{order.id.slice(0, 8)}...</span>,
    },
    {
      key: 'date',
      header: 'Date',
      render: (order: Order) => formatDate(order.createdAt),
    },
    {
      key: 'books',
      header: 'Books',
      render: (order: Order) => order.orderItems.map((i) => i.book.title).join(', '),
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (order: Order) => formatPrice(order.amount),
    },
    {
      key: 'status',
      header: 'Status',
      render: (order: Order) => (
        <Badge variant={statusBadge(order.status)}>{order.status}</Badge>
      ),
    },
  ];

  return (
    <div>
      <UserPageHeader title="Order History" description="View all your past orders." />
      {isLoading ? (
        <p className="text-slate-500">Loading orders...</p>
      ) : (
        <DataTable columns={columns} data={orders || []} keyField="id" emptyMessage="No orders yet" />
      )}
    </div>
  );
}
