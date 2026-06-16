import { Link } from 'react-router-dom';
import { Mail, Github } from 'lucide-react';
import logo from '../../assets/navlogo.png';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/50">
      <div className="mx-auto max-w-7xl px-4 py-12 md:px-6">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <Link to="/" className="flex items-center">
              <img src={logo} alt="Kirbik" className="h-8 object-contain" />
            </Link>
            <p className="mt-3 text-sm text-slate-500">
              Your digital library for discovering and reading amazing e-books.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-slate-900 dark:text-slate-100">Quick Links</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li><Link to="/books" className="hover:text-brand-600">Browse Books</Link></li>
              <li><Link to="/categories" className="hover:text-brand-600">Categories</Link></li>
              <li><Link to="/about" className="hover:text-brand-600">About Us</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-slate-900 dark:text-slate-100">Support</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li><Link to="/contact" className="hover:text-brand-600">Contact Us</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-brand-600">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-brand-600">Terms & Conditions</Link></li>
              <li><Link to="/disclaimer" className="hover:text-brand-600">Disclaimer</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-slate-900 dark:text-slate-100">Connect</h4>
            <div className="mt-3 flex gap-3">
              <a href="mailto:support@kirbik.com" className="text-slate-500 hover:text-brand-600">
                <Mail className="h-5 w-5" />
              </a>
              <a href="https://github.com" target="_blank" rel="noreferrer" className="text-slate-500 hover:text-brand-600">
                <Github className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>
        <div className="mt-8 border-t border-slate-200 pt-8 text-center text-sm text-slate-500 dark:border-slate-700">
          © {new Date().getFullYear()} Kirbik. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
