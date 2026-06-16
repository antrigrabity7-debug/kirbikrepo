import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { 
  Search, Menu, X, LogOut, LayoutDashboard, Home, BookOpen, Grid, 
  Info, MessageSquare, Settings, Library, Phone, Heart, User, 
  Shield, FileText, AlertTriangle 
} from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { Button } from '../ui/Button';
import { Footer } from './Footer';
import { Modal } from '../ui/Modal';
import api from '../../lib/axios';
import toast from 'react-hot-toast';
import logo from '../../assets/navlogo.png';

const mobileBottomLinks = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/library', label: 'Library', icon: Library },
  { to: '/books', label: 'Books', icon: BookOpen },
  { to: '/wishlist', label: 'Wishlist', icon: Heart },
  { to: '/profile', label: 'Profile', icon: User },
];

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setShowMobileSearch(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/80">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-6">
        <Link to="/" className="flex items-center">
          <img src={logo} alt="Kirbik" className="h-8 md:h-10 object-contain" />
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <Link
            to="/"
            className="text-sm font-medium text-slate-650 transition-colors hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400"
          >
            Home
          </Link>
          <Link
            to="/books"
            className="text-sm font-medium text-slate-650 transition-colors hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400"
          >
            Books
          </Link>
          <Link
            to="/categories"
            className="text-sm font-medium text-slate-650 transition-colors hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400"
          >
            Categories
          </Link>
          
          {/* Hoverable Information Dropdown */}
          <div className="relative group py-2">
            <button
              className="flex items-center gap-1 text-sm font-medium text-slate-650 transition-colors hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400 focus:outline-none cursor-pointer"
            >
              Pages
              <svg className="h-3.5 w-3.5 transform group-hover:rotate-180 transition-transform duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            <div className="absolute left-0 mt-1 hidden w-52 rounded-xl border border-slate-200 bg-white py-1.5 shadow-xl group-hover:block dark:border-slate-700 dark:bg-slate-800 animate-in fade-in slide-in-from-top-2 duration-250 z-50">
              {[
                { to: '/about', label: 'About Us', icon: Info },
                { to: '/contact', label: 'Contact Us', icon: MessageSquare },
                { to: '/privacy-policy', label: 'Privacy Policy', icon: Shield },
                { to: '/terms', label: 'Terms & Conditions', icon: FileText },
                { to: '/disclaimer', label: 'Disclaimer', icon: AlertTriangle },
              ].map((subLink) => {
                const Icon = subLink.icon;
                return (
                  <Link
                    key={subLink.to}
                    to={subLink.to}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-brand-600 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-brand-400 transition-colors"
                  >
                    <Icon className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-brand-500" />
                    {subLink.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>

        <div className="flex items-center gap-2">
          <form onSubmit={handleSearch} className="hidden items-center md:flex">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                placeholder="Search books..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-48 rounded-lg border border-slate-300 bg-white py-1.5 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none dark:border-slate-600 dark:bg-slate-800 lg:w-64"
              />
            </div>
          </form>

          {isAuthenticated && user ? (
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-500 text-sm font-medium text-white">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="hidden text-sm font-medium md:block text-slate-800 dark:text-slate-200">{user.name}</span>
              </button>
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-lg border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-700 dark:bg-slate-800 z-50">
                  <Link
                    to="/dashboard"
                    className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-700"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </Link>
                  <Link
                    to="/library"
                    className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-700"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <Library className="h-4 w-4" /> My Library
                  </Link>
                  <Link
                    to="/wishlist"
                    className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-700"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <Heart className="h-4 w-4" /> Wishlist
                  </Link>
                  <Link
                    to="/profile"
                    className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-700"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <Settings className="h-4 w-4" /> Settings
                  </Link>
                  {user.role === 'ADMIN' && (
                    <Link
                      to="/admin"
                      className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-700"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <LayoutDashboard className="h-4 w-4" /> Admin Panel
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-655 hover:bg-slate-50 dark:hover:bg-slate-700"
                  >
                    <LogOut className="h-4 w-4" /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden gap-2 md:flex">
              <Link to="/login"><Button variant="ghost" size="sm">Login</Button></Link>
              <Link to="/register"><Button size="sm">Sign Up</Button></Link>
            </div>
          )}

          {/* Mobile Search Button */}
          <button
            onClick={() => {
              setShowMobileSearch(!showMobileSearch);
              setMobileOpen(false);
            }}
            className={`rounded-lg p-2 md:hidden transition-colors ${showMobileSearch ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400' : 'text-slate-650 hover:bg-slate-100 dark:text-slate-350 dark:hover:bg-slate-800'}`}
            title="Search Books"
          >
            <Search className="h-5 w-5" />
          </button>

          <Link
            to="/profile"
            className="rounded-lg p-2 md:hidden text-slate-650 hover:bg-slate-100 dark:text-slate-350 dark:hover:bg-slate-800"
            title="Settings"
          >
            <Settings className="h-5 w-5" />
          </Link>

          <button
            className="rounded-lg p-2 md:hidden text-slate-650 hover:bg-slate-100 dark:text-slate-350 dark:hover:bg-slate-800"
            onClick={() => {
              setMobileOpen(!mobileOpen);
              setShowMobileSearch(false);
            }}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Search Input Overlay */}
      {showMobileSearch && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden dark:border-slate-700 dark:bg-slate-900 animate-in slide-in-from-top duration-200">
          <form onSubmit={handleSearch} className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              placeholder="Search books..."
              value={searchQuery}
              autoFocus
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-slate-50 py-1.5 pl-9 pr-3 text-sm focus:border-brand-500 focus:bg-white focus:outline-none dark:border-slate-600 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
          </form>
        </div>
      )}

      {mobileOpen && (
        <div className="border-t border-slate-200 px-4 py-4 md:hidden dark:border-slate-700 bg-white dark:bg-slate-900 space-y-4 animate-in slide-in-from-top duration-200">
          {/* Mobile primary links */}
          <div className="space-y-1">
            {[
              { to: '/', label: 'Home', icon: Home },
              { to: '/books', label: 'Books', icon: BookOpen },
              { to: '/categories', label: 'Categories', icon: Grid },
            ].map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className="flex items-center gap-3 py-2.5 px-3 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
                  onClick={() => setMobileOpen(false)}
                >
                  <Icon className="h-4.5 w-4.5 text-slate-400" />
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="h-px bg-slate-200 dark:bg-slate-850 my-1" />

          {/* Mobile support & legal links */}
          <div className="space-y-0.5">
            {[
              { to: '/about', label: 'About Us', icon: Info },
              { to: '/contact', label: 'Contact Us', icon: MessageSquare },
              { to: '/privacy-policy', label: 'Privacy Policy', icon: Shield },
              { to: '/terms', label: 'Terms & Conditions', icon: FileText },
              { to: '/disclaimer', label: 'Disclaimer', icon: AlertTriangle },
            ].map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className="flex items-center gap-3 py-2 px-3 rounded-lg text-xs font-semibold text-slate-500 hover:bg-slate-50 hover:text-brand-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-brand-400 transition-colors"
                  onClick={() => setMobileOpen(false)}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  {link.label}
                </Link>
              );
            })}
          </div>

          {!isAuthenticated && (
            <div className="flex gap-2 pt-2">
              <Link to="/login" className="flex-1" onClick={() => setMobileOpen(false)}>
                <Button variant="outline" className="w-full">Login</Button>
              </Link>
              <Link to="/register" className="flex-1" onClick={() => setMobileOpen(false)}>
                <Button className="w-full">Sign Up</Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

export function PublicLayout() {
  const location = useLocation();
  const { user, isAuthenticated, updateUser } = useAuthStore();

  const [phoneModalOpen, setPhoneModalOpen] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [phoneLoading, setPhoneLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user && user.role === 'USER' && !user.phoneNumber) {
      const dismissed = sessionStorage.getItem(`phone_prompt_dismissed_${user.id}`);
      if (!dismissed) {
        setPhoneModalOpen(true);
      }
    } else {
      setPhoneModalOpen(false);
    }
  }, [isAuthenticated, user]);

  const handleClosePhoneModal = () => {
    if (user) {
      sessionStorage.setItem(`phone_prompt_dismissed_${user.id}`, 'true');
    }
    setPhoneModalOpen(false);
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber.trim()) {
      setPhoneError('Phone number is required');
      return;
    }
    if (phoneNumber.length !== 10) {
      setPhoneError('Please enter a valid 10-digit mobile number');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phoneNumber)) {
      setPhoneError('Please enter a valid Indian mobile number starting with 6-9');
      return;
    }

    setPhoneLoading(true);
    setPhoneError('');
    const fullPhoneNumber = `+91${phoneNumber.trim()}`;
    try {
      await api.put('/auth/profile', { phoneNumber: fullPhoneNumber });
      updateUser({ phoneNumber: fullPhoneNumber });
      toast.success('Phone number saved successfully!');
      setPhoneModalOpen(false);
    } catch (err: any) {
      setPhoneError(err.response?.data?.message || 'Failed to save phone number');
    } finally {
      setPhoneLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col pb-16 md:pb-0">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 px-4 py-2 shadow-[0_-2px_10px_rgba(0,0,0,0.05)] backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 md:hidden">
        <div className="flex justify-around items-center">
          {mobileBottomLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'text-brand-600 dark:text-brand-400 font-semibold scale-105'
                    : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'stroke-[2.5px]' : 'stroke-[1.8px]'}`} />
                <span className="text-[10px] tracking-wide font-medium">{link.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <Modal open={phoneModalOpen} onClose={handleClosePhoneModal} size="sm">
        <div className="flex flex-col items-center text-center p-2">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-950/50 dark:text-brand-400">
            <Phone className="h-6 w-6" />
          </div>
          <h3 className="mb-2 text-xl font-bold text-slate-900 dark:text-slate-100">Add Phone Number</h3>
          <p className="mb-6 text-sm text-slate-500 dark:text-slate-400">
            Please enter your phone number to receive order updates, delivery notifications, and premium support.
          </p>
          <form onSubmit={handlePhoneSubmit} className="w-full space-y-4 text-left">
            <div>
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Mobile Number
              </label>
              <div className="mt-1.5 flex rounded-lg border border-slate-300 bg-white shadow-sm focus-within:border-brand-500 focus-within:ring-1 focus-within:ring-brand-500 dark:border-slate-700 dark:bg-slate-800">
                <span className="flex items-center gap-1.5 rounded-l-lg bg-slate-50 px-3 py-2 text-sm text-slate-500 border-r border-slate-200 dark:bg-slate-850 dark:text-slate-400 dark:border-slate-700 select-none">
                  <span className="text-base">🇮🇳</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">+91</span>
                </span>
                <input
                  type="tel"
                  placeholder="Enter 10-digit number"
                  value={phoneNumber}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '');
                    if (val.length <= 10) {
                      setPhoneNumber(val);
                    }
                    if (phoneError) setPhoneError('');
                  }}
                  className="w-full rounded-r-lg bg-transparent px-3 py-2 text-sm focus:outline-none text-slate-900 dark:text-slate-100 placeholder-slate-450"
                  required
                />
              </div>
              {phoneError && (
                <p className="mt-1 text-xs text-red-500 font-medium">
                  {phoneError}
                </p>
              )}
            </div>
            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="ghost"
                onClick={handleClosePhoneModal}
                className="flex-1 border border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                Skip
              </Button>
              <Button
                type="submit"
                loading={phoneLoading}
                className="flex-1 bg-brand-600 hover:bg-brand-700 text-white shadow-sm"
              >
                Save
              </Button>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
}
