import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../lib/axios';
import type { Category } from '../../types';
import { DataTable } from '../../components/ui/DataTable';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';

export default function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');

  const { data: categories, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await api.get('/categories');
      return data.data as Category[];
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (editing) {
        await api.put(`/admin/categories/${editing.id}`, { name });
      } else {
        await api.post('/admin/categories', { name });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.success(editing ? 'Category updated' : 'Category created');
      setModalOpen(false);
      setName('');
      setEditing(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/admin/categories/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      toast.success('Category deleted');
    },
  });

  const columns = [
    { key: 'name', header: 'Name' },
    { key: 'slug', header: 'Slug' },
    {
      key: 'actions',
      header: 'Actions',
      render: (c: Category) => (
        <div className="flex gap-2">
          <button onClick={() => { setEditing(c); setName(c.name); setModalOpen(true); }} className="text-brand-600"><Pencil className="h-4 w-4" /></button>
          <button onClick={() => deleteMutation.mutate(c.id)} className="text-red-500"><Trash2 className="h-4 w-4" /></button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Categories</h1>
        <Button onClick={() => { setEditing(null); setName(''); setModalOpen(true); }} className="gap-2">
          <Plus className="h-4 w-4" /> Add Category
        </Button>
      </div>
      {isLoading ? <p>Loading...</p> : <DataTable columns={columns} data={categories || []} keyField="id" />}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Category' : 'Add Category'}>
        <div className="space-y-4">
          <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} />
          <Button onClick={() => saveMutation.mutate()} loading={saveMutation.isPending} className="w-full">
            {editing ? 'Update' : 'Create'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}

export function AdminUsersPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'users'],
    queryFn: async () => {
      const { data } = await api.get('/admin/users');
      return data.data as { users: { id: string; name: string; email: string; role: string; emailVerified: boolean; createdAt: string }[] };
    },
  });

  const queryClient = useQueryClient();
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/admin/users/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      toast.success('User deleted');
    },
  });

  const columns = [
    { key: 'name', header: 'Name' },
    { key: 'email', header: 'Email' },
    { key: 'role', header: 'Role' },
    {
      key: 'status',
      header: 'Status',
      render: (u: { emailVerified: boolean }) => u.emailVerified ? 'Verified' : 'Unverified',
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (u: { id: string; role: string }) => (
        u.role !== 'ADMIN' ? (
          <button onClick={() => deleteMutation.mutate(u.id)} className="text-red-500 text-sm">Delete</button>
        ) : null
      ),
    },
  ];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Users</h1>
      {isLoading ? <p>Loading...</p> : <DataTable columns={columns} data={data?.users || []} keyField="id" />}
    </div>
  );
}

export function AdminOrdersPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'orders'],
    queryFn: async () => {
      const { data } = await api.get('/admin/orders');
      return data.data as { orders: import('../../types').Order[] };
    },
  });

  const columns = [
    { key: 'id', header: 'ID', render: (o: import('../../types').Order) => o.id.slice(0, 8) + '...' },
    { key: 'user', header: 'User', render: (o: import('../../types').Order) => o.user?.name || '—' },
    { key: 'amount', header: 'Amount', render: (o: import('../../types').Order) => `₹${o.amount}` },
    { key: 'status', header: 'Status' },
    { key: 'createdAt', header: 'Date', render: (o: import('../../types').Order) => new Date(o.createdAt).toLocaleDateString() },
  ];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Orders</h1>
      {isLoading ? <p>Loading...</p> : <DataTable columns={columns} data={data?.orders || []} keyField="id" />}
    </div>
  );
}
