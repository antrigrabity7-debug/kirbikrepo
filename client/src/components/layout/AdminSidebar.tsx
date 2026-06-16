import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  FolderOpen,
  Users,
  ShoppingBag,
  Ticket,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Image,
} from 'lucide-react';
import { useUIStore } from '../../stores/uiStore';
import { useAuthStore } from '../../stores/authStore';
import { cn } from '../../lib/utils';

const links = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/books', icon: BookOpen, label: 'Books' },
  { to: '/admin/categories', icon: FolderOpen, label: 'Categories' },
  { to: '/admin/users', icon: Users, label: 'Users' },
  { to: '/admin/users-directory', icon: Users, label: 'User Directory' },
  { to: '/admin/orders', icon: ShoppingBag, label: 'Orders' },
  { to: '/admin/coupons', icon: Ticket, label: 'Coupons' },
  { to: '/admin/banners', icon: Image, label: 'Banners' },
  { to: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
];

export function AdminSidebar() {
  const { sidebarOpen, setSidebarOpen } = useUIStore();

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-30 flex h-full flex-col border-r border-slate-200 bg-white transition-all dark:border-slate-700 dark:bg-slate-900',
        sidebarOpen ? 'w-64' : 'w-16'
      )}
    >
      <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-700">
        {sidebarOpen && (
          <span className="text-lg font-bold text-brand-500">Kirbik Admin</span>
        )}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          {sidebarOpen ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
        </button>
      </div>
      <nav className="flex-1 space-y-1 p-2">
        {links.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-brand-500 text-white'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              )
            }
          >
            <Icon className="h-5 w-5 shrink-0" />
            {sidebarOpen && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export function AdminLayout() {
  const { sidebarOpen } = useUIStore();
  const { user } = useAuthStore();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <AdminSidebar />
      <div className={cn('transition-all', sidebarOpen ? 'ml-64' : 'ml-16')}>
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-6 dark:border-slate-700 dark:bg-slate-900">
          <h2 className="text-sm font-medium text-slate-500">Admin Panel</h2>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">{user?.name}</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-500 text-sm text-white">
              {user?.name.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
