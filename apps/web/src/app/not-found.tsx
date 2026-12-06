import { Button } from '@/components/ui/button';
import { ArrowLeft, LayoutDashboard } from 'lucide-react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="not-found-page">
      <div className="not-found-card">
        <div className="not-found-brand">
          <span className="not-found-mark" aria-hidden="true">
            S
          </span>
          Salkhi
        </div>

        <p className="not-found-code" aria-hidden="true">
          404
        </p>
        <h1>Esta página no existe</h1>
        <p className="not-found-copy">
          El enlace puede haber cambiado o esa venta ya no está aquí. Vuelve al inicio y sigue desde
          ahí.
        </p>

        <div className="not-found-actions">
          <Button asChild>
            <Link href="/">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Volver al inicio
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/app">
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              Ir al dashboard
            </Link>
          </Button>
        </div>

        <p className="not-found-foot">Página no encontrada · Error 404</p>
      </div>
    </main>
  );
}
