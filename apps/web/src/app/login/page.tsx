'use client';

import { AuthShell } from '@/components/auth-shell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLogin } from '@/hooks/use-auth';
import Link from 'next/link';
import { useState } from 'react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const login = useLogin();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    login.mutate({ email, password });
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
        title: 'Vuelve a tu caja.',
        text: 'Sigue vendiendo donde lo dejaste. Offline-first y multi-sucursal.',
      }}
      title="Iniciar sesión"
      subtitle="Accede a tu punto de venta."
      footer={
        <>
          ¿No tienes cuenta? <Link href="/signup">Crear una</Link>
        </>
      }
    >
      <form onSubmit={submit}>
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@empresa.com"
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="password">Contraseña</Label>
          <Input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </div>

        {login.isError && (
          <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {login.error.detail || 'Credenciales inválidas'}
          </div>
        )}

        <Button type="submit" className="w-full" disabled={login.isPending}>
          {login.isPending ? 'Entrando...' : 'Entrar'}
        </Button>
      </form>
    </AuthShell>
  );
}
