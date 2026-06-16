import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { useAuthStore } from '../../stores/authStore';
import { Input } from '../../components/ui/Input';
import { Eye, EyeOff, Mail, Lock, User, Shield, Bolt, BookOpen, UserPlus } from 'lucide-react';
import { useState } from 'react';
import navlogo from '../../assets/navlogo.png';
import './auth.css';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type FormData = z.infer<typeof schema>;

/* ── animation variants ─────────────────────────────────────── */
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.15 },
  },
} as const;

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring' as const, stiffness: 100, damping: 15 },
  },
} as const;

const slideInLeft = {
  hidden: { opacity: 0, x: -60 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { type: 'spring' as const, stiffness: 60, damping: 18, duration: 0.8 },
  },
} as const;

const slideInRight = {
  hidden: { opacity: 0, x: 60 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { type: 'spring' as const, stiffness: 60, damping: 18, duration: 0.8 },
  },
} as const;

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register: registerUser, isLoading } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      await registerUser(data.name, data.email, data.password);
      toast.success('Account created successfully!');
      navigate('/');
    } catch {
      toast.error('Registration failed. Email may already be in use.');
    }
  };

  return (
    <div className="auth-page-wrapper">
      <div className="auth-container">
        {/* ── LEFT PANEL — Bookstore Quote & Features ── */}
        <motion.div
          className="auth-illustration"
          variants={slideInLeft}
          initial="hidden"
          animate="visible"
        >
          <div className="auth-left-logo">
            <span className="text-white font-extrabold text-2xl tracking-widest flex items-center gap-1 font-sans">
              KIRB<span className="text-brand-500">I</span>K
            </span>
          </div>

          <div className="auth-illustration__inner">
            <motion.div 
              className="quote-card"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
            >
              <span className="quote-icon">“</span>
              <p className="quote-text">
                A book is a dream that you hold in your hand.
              </p>
              <p className="quote-author">— Neil Gaiman</p>
            </motion.div>

            {/* Feature items */}
            <div className="feature-items">
              <div className="feature-item">
                <div className="feature-icon-wrapper">
                  <Shield className="feature-icon" />
                </div>
                <div className="feature-text">
                  <h4>Secure & Trusted</h4>
                  <p>Your data is safe with us.</p>
                </div>
              </div>
              <div className="feature-item">
                <div className="feature-icon-wrapper">
                  <Bolt className="feature-icon" />
                </div>
                <div className="feature-text">
                  <h4>Fast & Reliable</h4>
                  <p>Seamless access to your favorite books.</p>
                </div>
              </div>
              <div className="feature-item">
                <div className="feature-icon-wrapper">
                  <BookOpen className="feature-icon" />
                </div>
                <div className="feature-text">
                  <h4>Built for Readers</h4>
                  <p>Designed by readers, for readers.</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── RIGHT PANEL — Register Form ── */}
        <motion.div
          className="auth-form-panel"
          variants={slideInRight}
          initial="hidden"
          animate="visible"
        >
          <div className="auth-card-wrapper">
            <motion.div
              className="auth-card"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {/* Logo */}
              <motion.div variants={itemVariants} className="auth-logo-center">
                <Link to="/">
                  <img
                    src={navlogo}
                    alt="Kirbik"
                    className="mx-auto h-10 object-contain"
                  />
                </Link>
              </motion.div>

              {/* Header */}
              <motion.div variants={itemVariants} className="auth-header">
                <h2>Create Your Account</h2>
                <p>Join KIRBIK and discover your next favorite book.</p>
              </motion.div>

              {/* Form */}
              <motion.form
                onSubmit={handleSubmit(onSubmit)}
                className="auth-form"
                variants={containerVariants}
              >
                <motion.div variants={itemVariants} className="auth-input-group">
                  <div className="auth-input-icon">
                    <User className="auth-icon" />
                  </div>
                  <Input
                    label="Full Name"
                    placeholder="Enter your full name"
                    error={errors.name?.message}
                    {...register('name')}
                  />
                </motion.div>

                <motion.div variants={itemVariants} className="auth-input-group">
                  <div className="auth-input-icon">
                    <Mail className="auth-icon" />
                  </div>
                  <Input
                    label="Email Address"
                    type="email"
                    placeholder="Enter your email"
                    error={errors.email?.message}
                    {...register('email')}
                  />
                </motion.div>

                <motion.div variants={itemVariants} className="auth-input-group">
                  <div className="auth-input-icon">
                    <Lock className="auth-icon" />
                  </div>
                  <Input
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Create a password"
                    error={errors.password?.message}
                    {...register('password')}
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </motion.div>

                <motion.div variants={itemVariants} className="auth-input-group">
                  <div className="auth-input-icon">
                    <Lock className="auth-icon" />
                  </div>
                  <Input
                    label="Confirm Password"
                    type={showConfirm ? 'text' : 'password'}
                    placeholder="Confirm your password"
                    error={errors.confirmPassword?.message}
                    {...register('confirmPassword')}
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowConfirm(!showConfirm)}
                    tabIndex={-1}
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </motion.div>

                <motion.div variants={itemVariants} className="auth-extras flex justify-start">
                  <label className="auth-remember items-start">
                    <input type="checkbox" className="auth-checkbox mt-0.5" required />
                    <span className="text-left leading-normal">
                      I agree to the{' '}
                      <Link to="/about" className="auth-terms-link font-medium">Terms of Service</Link>
                      {' '}and{' '}
                      <Link to="/about" className="auth-terms-link font-medium">Privacy Policy</Link>
                    </span>
                  </label>
                </motion.div>

                <motion.div variants={itemVariants}>
                  <button type="submit" className="btn-primary w-full" disabled={isLoading}>
                    {isLoading ? (
                      'Loading...'
                    ) : (
                      <>
                        <UserPlus className="h-4 w-4" /> Create Account
                      </>
                    )}
                  </button>
                </motion.div>

                {/* Divider */}
                <motion.div variants={itemVariants} className="auth-divider">
                  <span>or continue with</span>
                </motion.div>

                {/* Social Buttons */}
                <motion.div variants={itemVariants} className="auth-social-row">
                  <button type="button" className="auth-social-btn">
                    <svg className="h-5 w-5" viewBox="0 0 24 24">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                  </button>
                  <button type="button" className="auth-social-btn">
                    <svg className="h-5 w-5 text-[#1877F2]" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                  </button>
                  <button type="button" className="auth-social-btn">
                    <svg className="h-5 w-5 text-black" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 4.17c.66-.81 1.11-1.93.99-3.06-1 .04-2.2.67-2.92 1.51-.63.73-1.18 1.87-1.03 2.98 1.11.09 2.25-.59 2.96-1.43z"/>
                    </svg>
                  </button>
                </motion.div>

                {/* Footer link */}
                <motion.p variants={itemVariants} className="auth-footer-text">
                  Already have an account?{' '}
                  <Link to="/login" className="auth-switch-link font-semibold">
                    Login
                  </Link>
                </motion.p>
              </motion.form>
            </motion.div>

            {/* Copyright */}
            <div className="auth-copyright">
              © 2025 KIRBIK. All rights reserved.
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
