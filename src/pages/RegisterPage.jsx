import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { useToast } from '../hooks/useToast';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { clearAuthError, registerUser } from '../store/slices/authSlice';
import { registerSchema } from '../utils/validators';

export default function RegisterPage() {
  useDocumentTitle('Create Account', 'Create a ShopSphere account to save preferences and track orders.');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { isAuthenticated, authError } = useSelector((state) => state.auth);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      showToast({
        title: 'Account created',
        description: 'Welcome to ShopSphere!',
        type: 'success',
      });
      navigate('/profile', { replace: true });
    }
  }, [isAuthenticated, navigate, showToast]);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
  });

  const passwordVal = useWatch({ control, name: 'password', defaultValue: '' }) || '';
  const strengthScore =
    (passwordVal.length >= 8 ? 1 : 0) +
    (/[A-Z]/.test(passwordVal) ? 1 : 0) +
    (/[0-9]/.test(passwordVal) ? 1 : 0) +
    (/[^A-Za-z0-9]/.test(passwordVal) ? 1 : 0);

  const onSubmit = (data) => {
    dispatch(registerUser(data));
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-14 sm:px-6 lg:py-20">
      <div className="rounded-3xl border border-zinc-200 bg-white p-7 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="text-center">
          <span className="inline-block rounded-full bg-zinc-100 px-3 py-1 text-[11px] font-semibold tracking-wider text-zinc-700 uppercase dark:bg-zinc-800 dark:text-zinc-300">
            Join ShopSphere
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Create your account
          </h1>
          <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
            Save shipping addresses, manage favorites, and track orders locally.
          </p>
        </div>

        {authError ? (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
          >
            {authError}
          </div>
        ) : null}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
          <div>
            <label htmlFor="reg-name" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              placeholder="Elena Rostova"
              {...register('name')}
              className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-white px-3.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
            />
            {errors.name ? (
              <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.name.message}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              placeholder="elena@studio.com"
              {...register('email')}
              className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-white px-3.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
            />
            {errors.email ? (
              <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.email.message}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="At least 8 chars, 1 uppercase & number"
                {...register('password')}
                className="h-11 w-full rounded-xl border border-zinc-200 bg-white pr-11 pl-3.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 right-2.5 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {passwordVal.length > 0 ? (
              <div className="mt-2 flex gap-1.5" aria-hidden="true">
                {[1, 2, 3, 4].map((level) => (
                  <div
                    key={level}
                    className={`h-1 flex-1 rounded-full transition-colors ${
                      strengthScore >= level
                        ? strengthScore >= 3
                          ? 'bg-emerald-500'
                          : 'bg-amber-500'
                        : 'bg-zinc-200 dark:bg-zinc-800'
                    }`}
                  />
                ))}
              </div>
            ) : null}
            {errors.password ? (
              <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.password.message}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="reg-confirm" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Confirm Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="reg-confirm"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Re-enter password"
                {...register('confirmPassword')}
                className="h-11 w-full rounded-xl border border-zinc-200 bg-white pr-11 pl-3.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                className="absolute top-1/2 right-2.5 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.confirmPassword ? (
              <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.confirmPassword.message}
              </p>
            ) : null}
          </div>

          <div>
            <label className="flex cursor-pointer items-start gap-2.5 text-xs text-zinc-600 dark:text-zinc-400">
              <input
                type="checkbox"
                {...register('acceptTerms')}
                className="mt-0.5 h-4 w-4 rounded border-zinc-300 accent-zinc-950 dark:border-zinc-700 dark:accent-white"
              />
              <span>
                I understand this is a simulated local demo store and agree to store profile state
                in my browser LocalStorage.
              </span>
            </label>
            {errors.acceptTerms ? (
              <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                {errors.acceptTerms.message}
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-zinc-950 px-6 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <span>Create Account</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-zinc-500 dark:text-zinc-400">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-zinc-950 hover:underline dark:text-white">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
