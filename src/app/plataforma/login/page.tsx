'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { LuArrowLeft, LuArrowRight, LuEye, LuEyeOff } from 'react-icons/lu';
import { ApiError } from '@/lib/api/client';
import { plataformaTokenStorage } from '@/lib/auth/plataforma-storage';
import { iniciarSesionPlataforma } from '@/services/plataforma.service';
import { BrandLockup } from '@/components/ui/BrandLockup';

export default function PlataformaLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (plataformaTokenStorage.getAccessToken()) router.replace('/plataforma');
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (isSubmitting) return;
    setError(null);
    setIsSubmitting(true);
    try {
      await iniciarSesionPlataforma(email.trim(), password);
      router.replace('/plataforma');
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'No se pudo iniciar sesión. Inténtalo nuevamente.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-zinc-50 px-6 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[32rem] w-[32rem] -translate-x-1/2 rounded-full bg-indigo-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 right-0 h-[28rem] w-[28rem] rounded-full bg-cyan-500/10 blur-3xl"
      />

      <div className="relative w-full max-w-md">
        <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-xl shadow-zinc-200/60 sm:p-10">
          <div className="flex justify-center">
            <BrandLockup subtitle="Administración de plataforma" />
          </div>
          <div className="my-7 h-px w-full bg-zinc-100" />

          <p className="text-sm font-medium text-indigo-700">Panel de plataforma</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-zinc-950">
            Iniciar sesión
          </h2>
          <p className="mt-2 text-sm leading-6 text-zinc-500">
            Ingresá con las credenciales de tu cuenta superadmin.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-medium text-zinc-700">Correo electrónico</span>
              <input
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="superadmin@tudominio.com"
                className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-medium text-zinc-700">Contraseña</span>
              <span className="relative">
                <input
                  type={mostrarPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Tu contraseña"
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 pr-11 text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
                />
                <button
                  type="button"
                  aria-label={mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  title={mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  onClick={() => setMostrarPassword((mostrar) => !mostrar)}
                  className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center rounded-r-lg text-zinc-400 transition-colors hover:text-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-zinc-900"
                >
                  {mostrarPassword ? (
                    <LuEyeOff aria-hidden="true" size={17} />
                  ) : (
                    <LuEye aria-hidden="true" size={17} />
                  )}
                </button>
              </span>
            </label>
            {error && (
              <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 py-3 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Verificando…' : 'Entrar al panel'}
              {!isSubmitting && <LuArrowRight aria-hidden="true" size={16} />}
            </button>
          </form>
          <Link
            href="/login"
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-3 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
          >
            <LuArrowLeft aria-hidden="true" size={16} />
            Volver al login de comercios
          </Link>
        </div>

        <p className="mt-6 text-center text-xs text-zinc-400">
          Sesión independiente de los accesos de cada comercio.
        </p>
      </div>
    </main>
  );
}
