'use client';

import { AuthShell } from '@/components/auth-shell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuthStore } from '@/lib/store';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function SignupPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [form, setForm] = useState({
    businessName: '',
    slug: '',
    ownerName: '',
    ownerEmail: '',
    password: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const update = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((s) => ({ ...s, [k]: e.target.value }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3000/api/v1';
      const res = await fetch(`${apiBase}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const body = await res.json();
      if (!res.ok) {
        setError(body.detail ?? body.title ?? 'Error en el alta');
        return;
      }
      setAuth({
        accessToken: body.accessToken,
        refreshToken: body.refreshToken,
        tenantSlug: body.tenantSlug,
        userId: body.userId,
        userName: body.userName,
        userEmail: body.userEmail,
        role: body.primaryRole,
      });
      router.push('/app');
    } catch {
      setError('No se pudo conectar con el servidor. ¿Está corriendo `pnpm dev`?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="POS PARA COMERCIOS REALES"
      headline={
        <>
          Tu negocio, en una sola <span className="text-[var(--brand-gold)]">pantalla.</span>
        </>
      }
      description="Ventas, inventario, caja y reportes. Funciona offline y crece con tus sucursales."
      chips={['14 días gratis', 'Sin tarjeta', 'Instalable como app']}
      note={{
        title: 'Cobra desde el primer día.',
        text: 'Configura tu catálogo en 15 minutos y abre caja.',
      }}
      title="Crea tu cuenta"
      subtitle="14 días de prueba. No se requiere tarjeta."
      footer={
        <>
          ¿Ya tienes cuenta? <Link href="/login">Iniciar sesión</Link>
        </>
      }
    >
      <form onSubmit={submit}>
        <div className="flex flex-col gap-2">
          <Label htmlFor="businessName">Nombre del comercio</Label>
          <Input
            id="businessName"
            required
            value={form.businessName}
            onChange={update('businessName')}
            placeholder="Tecnomanía SA"
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="slug">Slug (subdominio)</Label>
          <Input
            id="slug"
            required
            pattern="[a-z0-9][a-z0-9-]+[a-z0-9]"
            value={form.slug}
            onChange={update('slug')}
            placeholder="tecnomania"
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="ownerName">Tu nombre</Label>
          <Input
            id="ownerName"
            required
            value={form.ownerName}
            onChange={update('ownerName')}
            placeholder="Juan Pérez"
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="ownerEmail">Email</Label>
          <Input
            id="ownerEmail"
            type="email"
            required
            value={form.ownerEmail}
            onChange={update('ownerEmail')}
            placeholder="juan@tecnomania.com"
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="password">Contraseña (mín. 10 caracteres)</Label>
          <Input
            id="password"
            type="password"
            required
            minLength={10}
            value={form.password}
            onChange={update('password')}
            placeholder="••••••••••"
          />
        </div>

        {error && (
          <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Creando...' : 'Crear cuenta'}
        </Button>
      </form>
    </AuthShell>
  );
}
