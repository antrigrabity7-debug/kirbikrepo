import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

const schema = z.object({
  email: z.string().email('Invalid email'),
});

type FormData = z.infer<typeof schema>;

export function ForgotPasswordPage() {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = (_data: FormData) => {
    toast.success('If an account exists, a reset link has been sent to your email.');
  };

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <h1 className="mb-2 text-2xl font-bold">Forgot Password</h1>
        <p className="mb-6 text-slate-500">Enter your email to receive a reset link</p>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Email" type="email" error={errors.email?.message} {...register('email')} />
          <Button type="submit" className="w-full">Send Reset Link</Button>
        </form>
        <p className="mt-4 text-center text-sm">
          <Link to="/login" className="text-brand-600 hover:underline">Back to login</Link>
        </p>
      </Card>
    </div>
  );
}

export function ResetPasswordPage() {
  const schema = z.object({
    password: z.string().min(6),
    confirmPassword: z.string(),
  }).refine((d) => d.password === d.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] });

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  });

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <h1 className="mb-6 text-2xl font-bold">Reset Password</h1>
        <form onSubmit={handleSubmit(() => toast.success('Password reset successfully'))} className="space-y-4">
          <Input label="New Password" type="password" error={errors.password?.message as string} {...register('password')} />
          <Input label="Confirm Password" type="password" error={errors.confirmPassword?.message as string} {...register('confirmPassword')} />
          <Button type="submit" className="w-full">Reset Password</Button>
        </form>
      </Card>
    </div>
  );
}

export function VerifyEmailPage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md text-center">
        <h1 className="mb-2 text-2xl font-bold">Verify Your Email</h1>
        <p className="text-slate-500">
          We&apos;ve sent a verification link to your email. Please check your inbox and click the link to verify your account.
        </p>
        <Button className="mt-6" onClick={() => toast.success('Verification email resent')}>
          Resend Email
        </Button>
      </Card>
    </div>
  );
}
