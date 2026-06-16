import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../lib/axios';
import type { Coupon } from '../../types';
import { DataTable } from '../../components/ui/DataTable';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { formatPrice, formatDate } from '../../lib/utils';

export default function AdminCouponsPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Coupon | null>(null);
  const [form, setForm] = useState({ code: '', discount: '', expiryDate: '', active: true });

  const { data: coupons, isLoading } = useQuery({
    queryKey: ['admin', 'coupons'],
    queryFn: async () => {
      const { data } = await api.get('/admin/coupons');
      return data.data as Coupon[];
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = { ...form, discount: parseFloat(form.discount) };
      if (editing) {
        await api.put(`/admin/coupons/${editing.id}`, payload);
      } else {
        await api.post('/admin/coupons', payload);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'coupons'] });
      toast.success(editing ? 'Coupon updated' : 'Coupon created');
      setModalOpen(false);
      setForm({ code: '', discount: '', expiryDate: '', active: true });
      setEditing(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/admin/coupons/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'coupons'] });
      toast.success('Coupon deleted');
    },
  });

  const columns = [
    { key: 'code', header: 'Code' },
    { key: 'discount', header: 'Discount', render: (c: Coupon) => formatPrice(c.discount) },
    { key: 'expiryDate', header: 'Expiry', render: (c: Coupon) => formatDate(c.expiryDate) },
    { key: 'active', header: 'Active', render: (c: Coupon) => <Badge variant={c.active ? 'success' : 'danger'}>{c.active ? 'Active' : 'Inactive'}</Badge> },
    {
      key: 'actions',
      header: 'Actions',
      render: (c: Coupon) => (
        <div className="flex gap-2">
          <button onClick={() => { setEditing(c); setForm({ code: c.code, discount: String(c.discount), expiryDate: c.expiryDate.split('T')[0], active: c.active }); setModalOpen(true); }} className="text-brand-600"><Pencil className="h-4 w-4" /></button>
          <button onClick={() => deleteMutation.mutate(c.id)} className="text-red-500"><Trash2 className="h-4 w-4" /></button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Coupons</h1>
        <Button onClick={() => { setEditing(null); setForm({ code: '', discount: '', expiryDate: '', active: true }); setModalOpen(true); }} className="gap-2">
          <Plus className="h-4 w-4" /> Add Coupon
        </Button>
      </div>
      {isLoading ? <p>Loading...</p> : <DataTable columns={columns} data={coupons || []} keyField="id" />}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Coupon' : 'Add Coupon'}>
        <div className="space-y-4">
          <Input label="Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} />
          <Input label="Discount (₹)" type="number" value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} />
          <Input label="Expiry Date" type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} />
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
            <span className="text-sm">Active</span>
          </label>
          <Button onClick={() => saveMutation.mutate()} loading={saveMutation.isPending} className="w-full">
            {editing ? 'Update' : 'Create'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
