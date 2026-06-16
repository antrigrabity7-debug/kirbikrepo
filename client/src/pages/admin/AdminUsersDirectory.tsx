import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Search,
  Phone,
  Mail,
  Calendar,
  ShoppingBag,
  DollarSign,
  User as UserIcon
} from 'lucide-react';
import api from '../../lib/axios';
import { DataTable } from '../../components/ui/DataTable';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Card } from '../../components/ui/Card';
import type { User } from '../../types';

interface OrderItemWithBook {
  book: {
    title: string;
  };
}

interface UserOrder {
  id: string;
  amount: number | string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  createdAt: string;
  orderItems: OrderItemWithBook[];
}

interface UserWithOrders extends User {
  orders?: UserOrder[];
}

export default function AdminUsersDirectoryPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'USER' | 'ADMIN'>('ALL');
  const [phoneFilter, setPhoneFilter] = useState<'ALL' | 'HAS_PHONE' | 'NO_PHONE'>('ALL');
  const [selectedUser, setSelectedUser] = useState<UserWithOrders | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'users-directory'],
    queryFn: async () => {
      const { data } = await api.get('/admin/users?limit=100');
      return data.data as { users: UserWithOrders[] };
    },
  });

  const users = data?.users || [];

  // Statistics calculations
  const totalUsers = users.length;
  const adminCount = users.filter((u) => u.role === 'ADMIN').length;
  const userCount = totalUsers - adminCount;
  const usersWithPhone = users.filter((u) => u.phoneNumber).length;
  const phoneCoveragePercent = totalUsers > 0 ? Math.round((usersWithPhone / totalUsers) * 100) : 0;

  // Filtered users list
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.phoneNumber && u.phoneNumber.includes(searchTerm));

    const matchesRole =
      roleFilter === 'ALL' || u.role === roleFilter;

    const matchesPhone =
      phoneFilter === 'ALL' ||
      (phoneFilter === 'HAS_PHONE' && u.phoneNumber) ||
      (phoneFilter === 'NO_PHONE' && !u.phoneNumber);

    return matchesSearch && matchesRole && matchesPhone;
  });

  const handleOpenDetails = (user: UserWithOrders) => {
    setSelectedUser(user);
    setDetailModalOpen(true);
  };

  const columns = [
    {
      key: 'name',
      header: 'User',
      render: (u: UserWithOrders) => (
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700 dark:bg-slate-800 dark:text-slate-300">
            {u.avatar ? (
              <img src={u.avatar} alt={u.name} className="h-10 w-10 rounded-full object-cover" />
            ) : (
              <UserIcon className="h-5 w-5" />
            )}
          </div>
          <div>
            <div className="font-semibold text-slate-900 dark:text-slate-100">{u.name}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{u.id.slice(0, 8)}...</div>
          </div>
        </div>
      ),
    },
    {
      key: 'email',
      header: 'Email',
      render: (u: UserWithOrders) => (
        <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
          <Mail className="h-4 w-4 shrink-0 text-slate-400" />
          <span>{u.email}</span>
        </div>
      ),
    },
    {
      key: 'phoneNumber',
      header: 'Phone Number',
      render: (u: UserWithOrders) => (
        u.phoneNumber ? (
          <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200 font-medium">
            <Phone className="h-4 w-4 shrink-0 text-brand-500" />
            <span>{u.phoneNumber}</span>
          </div>
        ) : (
          <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            Not Provided
          </span>
        )
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (u: UserWithOrders) => (
        <span
          className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ${
            u.role === 'ADMIN'
              ? 'bg-purple-100 text-purple-700 dark:bg-purple-950/40 dark:text-purple-400'
              : 'bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400'
          }`}
        >
          {u.role}
        </span>
      ),
    },
    {
      key: 'ordersCount',
      header: 'Orders',
      render: (u: UserWithOrders) => (
        <span className="font-medium text-slate-900 dark:text-slate-100">
          {u.orders?.length || 0}
        </span>
      ),
    },
    {
      key: 'totalSpent',
      header: 'Total Spent',
      render: (u: UserWithOrders) => {
        const spent = u.orders
          ?.filter((o) => o.status === 'COMPLETED')
          .reduce((sum, o) => sum + Number(o.amount), 0) || 0;
        return (
          <span className="font-semibold text-brand-600 dark:text-brand-400">
            ₹{spent.toLocaleString()}
          </span>
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (u: UserWithOrders) => (
        <Button size="sm" variant="outline" onClick={() => handleOpenDetails(u)}>
          View Info
        </Button>
      ),
    },
  ];

  // Selected User Detailed stats
  const selectedUserSpent = selectedUser?.orders
    ?.filter((o) => o.status === 'COMPLETED')
    .reduce((sum, o) => sum + Number(o.amount), 0) || 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">User Directory</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Monitor registered users, phone coverage, and purchase activities.
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="flex items-center gap-4 p-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
            <UserIcon className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Directory Users</p>
            <h3 className="text-2xl font-bold">{totalUsers}</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">{userCount} Users | {adminCount} Admins</p>
          </div>
        </Card>

        <Card className="flex items-center gap-4 p-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-brand-100 text-brand-600 dark:bg-brand-950/40 dark:text-brand-400">
            <Phone className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Phone Numbers</p>
            <h3 className="text-2xl font-bold">{usersWithPhone}</h3>
            <div className="mt-1 h-1.5 w-28 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full bg-brand-500 rounded-full"
                style={{ width: `${phoneCoveragePercent}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-400 mt-1">{phoneCoveragePercent}% Coverage</p>
          </div>
        </Card>

        <Card className="flex items-center gap-4 p-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100 text-purple-600 dark:bg-purple-950/40 dark:text-purple-400">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total User Orders</p>
            <h3 className="text-2xl font-bold">
              {users.reduce((sum, u) => sum + (u.orders?.length || 0), 0)}
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Across all registered users</p>
          </div>
        </Card>

        <Card className="flex items-center gap-4 p-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100 text-green-600 dark:bg-green-950/40 dark:text-green-400">
            <DollarSign className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Directory Spent</p>
            <h3 className="text-2xl font-bold">
              ₹
              {users
                .reduce(
                  (sum, u) =>
                    sum +
                    (u.orders
                      ?.filter((o) => o.status === 'COMPLETED')
                      .reduce((s, o) => s + Number(o.amount), 0) || 0),
                  0
                )
                .toLocaleString()}
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Completed orders revenue</p>
          </div>
        </Card>
      </div>

      {/* Filters & Search */}
      <Card className="p-4 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, email, or phone number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-4 text-sm focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900"
          />
        </div>

        <div className="flex gap-3">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as any)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="ALL">All Roles</option>
            <option value="USER">Users</option>
            <option value="ADMIN">Admins</option>
          </select>

          <select
            value={phoneFilter}
            onChange={(e) => setPhoneFilter(e.target.value as any)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="ALL">All Phone Statuses</option>
            <option value="HAS_PHONE">Has Phone Number</option>
            <option value="NO_PHONE">No Phone Number</option>
          </select>
        </div>
      </Card>

      {/* User Table */}
      {isLoading ? (
        <p className="text-center py-10">Loading users...</p>
      ) : (
        <DataTable
          columns={columns}
          data={filteredUsers}
          keyField="id"
          emptyMessage="No users match the search criteria."
        />
      )}

      {/* User Detail Modal */}
      <Modal open={detailModalOpen} onClose={() => setDetailModalOpen(false)} size="lg">
        {selectedUser && (
          <div className="space-y-6">
            {/* Header info */}
            <div className="flex flex-col items-center border-b border-slate-200 pb-5 text-center dark:border-slate-800 sm:flex-row sm:items-start sm:text-left gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700 text-2xl font-bold dark:bg-slate-800 dark:text-slate-300">
                {selectedUser.avatar ? (
                  <img src={selectedUser.avatar} alt={selectedUser.name} className="h-16 w-16 rounded-full object-cover" />
                ) : (
                  selectedUser.name.charAt(0).toUpperCase()
                )}
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">{selectedUser.name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">ID: {selectedUser.id}</p>
                <div className="flex flex-wrap gap-2 pt-1 justify-center sm:justify-start">
                  <span className="inline-flex items-center rounded-md bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700 dark:bg-purple-950/40 dark:text-purple-400">
                    {selectedUser.role}
                  </span>
                  <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${
                    selectedUser.emailVerified
                      ? 'bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400'
                      : 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                  }`}>
                    {selectedUser.emailVerified ? 'Email Verified' : 'Email Unverified'}
                  </span>
                </div>
              </div>
            </div>

            {/* Content info split */}
            <div className="grid gap-6 sm:grid-cols-2">
              {/* Contact Info */}
              <div className="space-y-3">
                <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Contact Details</h4>
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="h-4 w-4 text-slate-400" />
                    <span className="text-slate-700 dark:text-slate-300">{selectedUser.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-slate-400" />
                    <span className="text-slate-700 dark:text-slate-300">
                      {selectedUser.phoneNumber || 'Not provided'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-slate-400" />
                    <span className="text-slate-700 dark:text-slate-300">
                      Registered: {selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' }) : 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Purchase stats */}
              <div className="space-y-3">
                <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Activity Stats</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-900/50">
                    <p className="text-xs text-slate-400">Orders Placed</p>
                    <p className="text-lg font-bold text-slate-950 dark:text-slate-50">{selectedUser.orders?.length || 0}</p>
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-900/50">
                    <p className="text-xs text-slate-400">Total Spent</p>
                    <p className="text-lg font-bold text-brand-600 dark:text-brand-400">₹{selectedUserSpent.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Orders list */}
            <div className="space-y-3 pt-2">
              <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Order History</h4>
              {!selectedUser.orders || selectedUser.orders.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500 dark:border-slate-700">
                  This user has not placed any orders yet.
                </div>
              ) : (
                <div className="max-h-60 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-700">
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 bg-slate-100 dark:bg-slate-800 font-medium">
                      <tr>
                        <th className="px-3 py-2">Order ID</th>
                        <th className="px-3 py-2">Books Purchased</th>
                        <th className="px-3 py-2">Date</th>
                        <th className="px-3 py-2">Amount</th>
                        <th className="px-3 py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                      {selectedUser.orders.map((o) => (
                        <tr key={o.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                          <td className="px-3 py-2 font-mono text-[10px] text-slate-500">{o.id.slice(0, 8)}...</td>
                          <td className="px-3 py-2 text-slate-700 dark:text-slate-300">
                            {o.orderItems.map((item) => item.book.title).join(', ') || '—'}
                          </td>
                          <td className="px-3 py-2 text-slate-600 dark:text-slate-400">
                            {new Date(o.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-3 py-2 font-medium">₹{Number(o.amount).toLocaleString()}</td>
                          <td className="px-3 py-2">
                            <span className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                              o.status === 'COMPLETED'
                                ? 'bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-400'
                                : o.status === 'FAILED'
                                ? 'bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-400'
                                : 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400'
                            }`}>
                              {o.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Footer buttons */}
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <Button onClick={() => setDetailModalOpen(false)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
