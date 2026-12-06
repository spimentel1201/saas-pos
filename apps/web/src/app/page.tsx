'use client';

import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import {
  ArrowRight,
  BarChart3,
  Check,
  CircleX,
  CreditCard,
  HardDrive,
  Package,
  Smartphone,
  Tag,
  Users,
  Zap,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import type { ComponentType, ReactNode } from 'react';

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

type IconType = ComponentType<{ className?: string }>;

const navLinks = [
  { href: '#capacidades', label: 'Capacidades' },
  { href: '#como-funciona', label: 'Cómo funciona' },
  { href: '#planes', label: 'Planes' },
  { href: '#faq', label: 'FAQ' },
];

const trustChips = ['14 días gratis, sin tarjeta', 'Funciona offline', 'Instalable como app (PWA)'];

const proofPoints = [
  { value: 'Offline-first', label: 'Vendes aunque se vaya el internet' },
  { value: 'Multi-sucursal', label: 'Cada tienda con su caja y su stock' },
  { value: '14 días', label: 'De prueba, sin tarjeta de crédito' },
];

const painPoints = [
  '¿Usas Excel o un cuaderno para llevar tu inventario?',
  '¿Se te pierden productos porque no hay control de stock?',
  '¿Cierras caja con diferencias que no puedes explicar?',
  '¿Tu POS se detiene cuando se va el internet?',
];

type Feature = { icon: IconType; title: string; desc: string; group: string };

const features: Feature[] = [
  {
    icon: CreditCard,
    title: 'Caja y arqueo',
    desc: 'Apertura con fondo, movimientos IN/OUT, arqueo por denominaciones y cierre automático.',
    group: 'caja',
  },
  {
    icon: Zap,
    title: 'Velocidad de cajero',
    desc: 'Touch targets grandes, atajos de teclado y escaneo rápido para turnos largos.',
    group: 'caja',
  },
  {
    icon: Tag,
    title: 'Códigos de barras',
    desc: 'Genera EAN-13, Code128 y QR por producto, e imprime tus etiquetas.',
    group: 'caja',
  },
  {
    icon: Package,
    title: 'Inventario completo',
    desc: 'Stock por sucursal, mínimos, transferencias entre locales y ajustes auditados.',
    group: 'inventario',
  },
  {
    icon: Users,
    title: 'Multi-sucursal',
    desc: 'Administra todas tus tiendas desde un solo lugar, con su caja y su stock.',
    group: 'inventario',
  },
  {
    icon: HardDrive,
    title: 'Funciona offline',
    desc: 'Vende sin internet. Al volver la conexión, todo se sincroniza solo.',
    group: 'negocio',
  },
  {
    icon: BarChart3,
    title: 'Reportes claros',
    desc: 'Ventas, utilidad, inventario valorizado y top productos. Exporta a Excel.',
    group: 'negocio',
  },
  {
    icon: Smartphone,
    title: 'Desde tu celular',
    desc: 'Accede desde cualquier dispositivo y añade la app a tu pantalla de inicio.',
    group: 'negocio',
  },
];

const featureGroups = [
  { key: 'caja', title: 'En la caja', span: 'lg:col-span-7' },
  { key: 'inventario', title: 'Tu inventario', span: 'lg:col-span-5' },
  { key: 'negocio', title: 'Tu negocio, donde sea', span: 'lg:col-span-12' },
].map((group) => ({ ...group, items: features.filter((f) => f.group === group.key) }));

const steps = [
  {
    title: 'Crea tu cuenta',
    desc: 'Regístrate en minutos. 14 días de prueba, sin tarjeta de crédito.',
    icon: Zap,
  },
  {
    title: 'Agrega tus productos',
    desc: 'Carga tu catálogo y genera códigos de barras o QR al instante.',
    icon: Package,
  },
  {
    title: 'Empieza a vender',
    desc: 'Abre caja, escanea y cobra. Stock, reportes y arqueo se actualizan solos.',
    icon: BarChart3,
  },
];

const proofShots = [
  {
    src: '/proof-dashboard.png',
    alt: 'Salkhi: dashboard con ventas del día, tickets, stock crítico, clientes y gráfico semanal',
    caption: 'Ventas, tickets, stock y clientes en una sola pantalla',
    span: 'lg:col-span-12',
    sizes: '(min-width: 1024px) 95vw, 100vw',
  },
  {
    src: '/proof-caja.png',
    alt: 'Salkhi: gestión de caja con sesión abierta, monto de apertura y balance esperado',
    caption: 'Sesiones de caja con apertura, movimientos y arqueo',
    span: 'lg:col-span-5',
    sizes: '(min-width: 1024px) 40vw, 100vw',
  },
  {
    src: '/proof-catalogo.png',
    alt: 'Salkhi: catálogo de productos con SKU, precio, stock y estado activo',
    caption: 'Catálogo con SKU, precio y stock por producto',
    span: 'lg:col-span-7',
    sizes: '(min-width: 1024px) 58vw, 100vw',
  },
  {
    src: '/proof-reportes.png',
    alt: 'Salkhi: reportes con ventas totales, utilidad, unidades y productos más vendidos',
    caption: 'Ventas, utilidad y top productos en un solo reporte',
    span: 'lg:col-span-12',
    sizes: '(min-width: 1024px) 95vw, 100vw',
  },
];

const plans = [
  {
    name: 'Starter',
    price: 'S/ 79',
    period: '/mes',
    desc: 'Para un comercio con una sola tienda',
    features: ['1 sucursal', '200 productos', '1 cajero', 'Inventario básico', 'Reportes'],
    cta: 'Crear cuenta',
    highlighted: false,
  },
  {
    name: 'Growth',
    price: 'S/ 199',
    period: '/mes',
    desc: 'Para negocios que están creciendo',
    features: [
      'Hasta 5 sucursales',
      'Productos ilimitados',
      '5 cajeros por tienda',
      'Transferencias entre locales',
      'Reportes avanzados',
      'Exportación a Excel',
    ],
    cta: 'Crear cuenta',
    highlighted: true,
  },
  {
    name: 'Pro',
    price: 'S/ 499',
    period: '/mes',
    desc: 'Para redes de tiendas',
    features: [
      'Sucursales ilimitadas',
      'Todo lo de Growth',
      'API access',
      'Soporte prioritario',
      'Usuarios ilimitados',
      'Multi-almacén',
    ],
    cta: 'Crear cuenta',
    highlighted: false,
  },
];

const faqs = [
  {
    q: '¿Funciona sin internet?',
    a: 'Sí. Los productos y las ventas recientes se guardan en tu dispositivo. Las operaciones pendientes se sincronizan cuando vuelve la conexión.',
  },
  {
    q: '¿Puedo manejar varias tiendas?',
    a: 'Sí. Cada sucursal tiene su propia caja y su stock, y los movimientos entre locales quedan registrados.',
  },
  {
    q: '¿Necesito instalar un programa?',
    a: 'No. Salkhi es una PWA: abres la URL, inicias sesión y la añades a la pantalla de inicio de tu celular o computadora.',
  },
  {
    q: '¿Puedo exportar mis reportes?',
    a: 'Sí. Desde Reportes puedes exportar las ventas, utilidad y top productos a Excel.',
  },
  {
    q: '¿Cómo empiezo?',
    a: 'Creas tu cuenta, agregas tus productos y abres caja. Tienes 14 días de prueba sin tarjeta de crédito.',
  },
];

const footerColumns = [
  {
    title: 'Producto',
    links: [
      { label: 'Capacidades', href: '#capacidades' },
      { label: 'Cómo funciona', href: '#como-funciona' },
      { label: 'Planes', href: '#planes' },
    ],
  },
  {
    title: 'Ayuda',
    links: [
      { label: 'Preguntas frecuentes', href: '#faq' },
      { label: 'Iniciar sesión', href: '/login' },
      { label: 'Crear cuenta', href: '/signup' },
    ],
  },
];

function In({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.6, delay: reduce ? 0 : delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: reduce ? 0 : 0.55, delay: reduce ? 0 : delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

function GlowCta() {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--glow-x', `${event.clientX - rect.left}px`);
      el.style.setProperty('--glow-y', `${event.clientY - rect.top}px`);
    };
    el.addEventListener('pointermove', onMove, { passive: true });
    return () => el.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <section ref={ref} className="lp-cta lp-glow px-4 py-16 text-center sm:py-20">
      <Reveal className="mx-auto max-w-2xl">
        <p className="lp-eyebrow lp-eyebrow-light">EMPIEZA HOY</p>
        <h2>¿Listo para dejar el cuaderno?</h2>
        <p className="mx-auto mt-4 max-w-md">
          14 días gratis. Configura tu negocio en menos de 15 minutos.
        </p>
        <Button size="lg" variant="secondary" className="btn-press lp-cta-button mt-7" asChild>
          <Link href="/signup">
            Crear cuenta
            <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
          </Link>
        </Button>
      </Reveal>
    </section>
  );
}

export default function Page() {
  return (
    <div className="landing-page flex min-h-screen flex-col">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:border focus:bg-card focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:shadow-lg"
      >
        Saltar al contenido
      </a>

      <header className="lp-header sticky top-0 z-50">
        <span className="lp-progress" aria-hidden="true" />
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="lp-brand" aria-label="Salkhi, inicio">
            <span className="lp-brand-mark" aria-hidden="true">
              S
            </span>
            Salkhi
          </Link>
          <nav aria-label="Secciones" className="hidden items-center gap-7 lg:flex">
            {navLinks.map((link) => (
              <a key={link.href} href={link.href} className="lp-nav-link">
                {link.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-1 sm:gap-2">
            <ThemeToggle />
            <Button variant="ghost" size="sm" asChild className="hidden h-11 sm:inline-flex sm:h-9">
              <Link href="/login">Iniciar sesión</Link>
            </Button>
            <Button size="sm" asChild className="btn-press h-11 sm:h-9">
              <Link href="/signup">Crear cuenta</Link>
            </Button>
          </div>
        </div>
      </header>

      <main id="contenido" className="flex-1">
        <section className="lp-hero px-4 pb-14 pt-14 sm:px-6 sm:pb-20 sm:pt-20">
          <div className="mx-auto max-w-4xl text-center">
            <In>
              <p className="lp-eyebrow">POS PARA COMERCIOS REALES · PERÚ</p>
            </In>
            <In delay={0.06}>
              <h1 className="mt-5">
                Cierra caja temprano.{' '}
                <span className="lp-accent-word">Vende sin depender del internet.</span>
              </h1>
            </In>
            <In delay={0.12}>
              <p className="mx-auto mt-6 max-w-2xl text-base sm:text-lg">
                Inventario, ventas, caja, reportes y códigos de barra en un solo lugar.
                Multi-sucursal y offline-first, diseñado para comercios reales.
              </p>
            </In>
            <In delay={0.18}>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button size="lg" asChild className="btn-press lp-primary-button">
                  <Link href="/signup">
                    Crear cuenta gratis
                    <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="btn-press">
                  <a href="#como-funciona">Ver cómo funciona</a>
                </Button>
              </div>
            </In>
            <In delay={0.24}>
              <ul className="lp-trust mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
                {trustChips.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <Check className="h-4 w-4 shrink-0" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </In>
          </div>

          <In delay={0.12} className="mx-auto mt-12 max-w-5xl sm:mt-16">
            <figure className="lp-shot">
              <div className="lp-shot-bar" aria-hidden="true">
                <span />
                <span />
                <span />
                <p>Salkhi · Punto de venta</p>
              </div>
              <Image
                src="/pos-venta.png"
                alt="Salkhi: catálogo de productos, carrito con tres artículos y total con IGV"
                width={1296}
                height={886}
                priority
                sizes="(min-width: 1024px) 90vw, 100vw"
                className="h-auto w-full"
              />
              <div className="lp-float lp-float-left" aria-hidden="true">
                <span className="lp-float-dot" />
                Caja abierta · S/ 200.00
              </div>
              <div className="lp-float lp-float-right" aria-hidden="true">
                <span className="lp-float-dot" />
                Stock actualizado
              </div>
            </figure>
            <figcaption className="lp-caption mt-4 text-center">
              Captura real del producto con datos de prueba.
            </figcaption>
          </In>
        </section>

        <section className="lp-statement px-4 py-14 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-4xl">
            <Reveal>
              <p className="lp-eyebrow">UNA SOLA HERRAMIENTA</p>
              <h2 className="mt-4">
                Todo lo que pasa en tu tienda,{' '}
                <span className="lp-accent-word">en un solo lugar.</span>
              </h2>
            </Reveal>
            <Reveal delay={0.06} className="lp-metrics mt-9 grid gap-6 sm:mt-12 sm:grid-cols-3">
              {proofPoints.map((point) => (
                <div key={point.value} className="lp-metric">
                  <p className="lp-metric-value">{point.value}</p>
                  <p className="lp-metric-label">{point.label}</p>
                </div>
              ))}
            </Reveal>
          </div>
        </section>

        <section className="px-4 py-14 sm:px-6 sm:py-16">
          <div className="mx-auto max-w-3xl">
            <Reveal>
              <h2>¿Te suena familiar?</h2>
            </Reveal>
            <Reveal delay={0.05} className="lp-panel mt-7 rounded-2xl p-5 sm:mt-8 sm:p-6">
              <ul className="space-y-3 sm:space-y-4">
                {painPoints.map((pain) => (
                  <li key={pain} className="flex items-start gap-3">
                    <CircleX className="mt-0.5 h-5 w-5 shrink-0 lp-danger" aria-hidden />
                    <span>{pain}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-6 font-medium sm:mt-7">
                Tu negocio merece algo mejor que un cuaderno o un Excel.
              </p>
            </Reveal>
          </div>
        </section>

        <section id="capacidades" className="scroll-mt-24 px-4 py-14 sm:px-6 sm:py-16">
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <p className="lp-eyebrow">CAPACIDADES</p>
              <h2 className="mt-4">Todo lo que necesitas, nada que no</h2>
              <p className="mt-3">
                Un sistema completo para manejar tu negocio. Sin módulos extra, sin costos ocultos.
              </p>
            </Reveal>

            <div className="mt-9 grid gap-4 sm:mt-10 lg:grid-cols-12">
              {featureGroups.map((group, index) => (
                <Reveal
                  key={group.key}
                  delay={index * 0.05}
                  className={`${group.span} lp-feature-group rounded-xl border p-5 sm:p-6`}
                >
                  <h3 className="text-base sm:text-lg">{group.title}</h3>
                  <ul
                    className={
                      group.key === 'negocio' ? 'mt-4 grid gap-5 sm:grid-cols-3' : 'mt-4 space-y-5'
                    }
                  >
                    {group.items.map((feature) => {
                      const Icon = feature.icon;
                      return (
                        <li key={feature.title} className="flex gap-3">
                          <span className="lp-feature-icon mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
                            <Icon className="h-4 w-4" aria-hidden />
                          </span>
                          <span>
                            <span className="block text-sm font-semibold sm:text-base">
                              {feature.title}
                            </span>
                            <span className="lp-muted mt-1 block text-sm">{feature.desc}</span>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="como-funciona" className="scroll-mt-24 px-4 py-14 sm:px-6 sm:py-16">
          <div className="mx-auto max-w-5xl">
            <Reveal>
              <p className="lp-eyebrow">CÓMO EMPIEZAS</p>
              <h2 className="mt-4">Empieza en 3 pasos</h2>
            </Reveal>
            <ol className="lp-steps relative mt-9 grid gap-8 md:grid-cols-3 md:gap-6">
              <span aria-hidden="true" className="lp-steps-line hidden h-px md:block" />
              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <Reveal key={step.title} delay={index * 0.06} className="lp-step relative">
                    <span className="lp-step-icon flex h-14 w-14 items-center justify-center rounded-2xl border">
                      <Icon className="h-6 w-6" aria-hidden />
                    </span>
                    <span className="lp-step-number" aria-hidden="true">
                      0{index + 1}
                    </span>
                    <h3 className="mt-4 text-base sm:text-lg">{step.title}</h3>
                    <p className="mt-2 text-sm">{step.desc}</p>
                  </Reveal>
                );
              })}
            </ol>
          </div>
        </section>

        <section className="px-4 py-14 sm:px-6 sm:py-16">
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <p className="lp-eyebrow">PRUEBA DE PRODUCTO</p>
              <h2 className="mt-4">Así se ve funcionando</h2>
              <p className="mt-3">
                Capturas reales con datos de prueba. Así se ve Salkhi en dashboard, caja, catálogo y
                reportes.
              </p>
            </Reveal>

            <div className="mt-9 grid items-start gap-5 sm:mt-10 lg:grid-cols-12">
              {proofShots.map((shot, index) => (
                <Reveal key={shot.src} delay={index * 0.05} className={shot.span}>
                  <figure className="lp-shot">
                    <Image
                      src={shot.src}
                      alt={shot.alt}
                      width={1440}
                      height={600}
                      sizes={shot.sizes}
                      className="h-auto w-full"
                    />
                  </figure>
                  <figcaption className="lp-caption mt-3">{shot.caption}</figcaption>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="planes" className="lp-pricing scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-5xl">
            <Reveal>
              <p className="lp-eyebrow lp-eyebrow-light">PLANES</p>
              <h2 className="mt-4">Planes simples, sin sorpresas</h2>
              <p className="mt-3">Empieza gratis. Escala cuando tu negocio crezca.</p>
            </Reveal>

            <div className="mt-9 grid gap-4 sm:grid-cols-3">
              {plans.map((plan, index) => (
                <Reveal
                  key={plan.name}
                  delay={index * 0.05}
                  className={`lp-plan rounded-xl border p-5 sm:p-6 ${plan.highlighted ? 'lp-plan-highlight' : ''}`}
                >
                  {plan.highlighted && (
                    <span className="lp-plan-badge mb-3 inline-block rounded-full px-3 py-1 text-xs font-semibold">
                      Más popular
                    </span>
                  )}
                  <h3 className="text-lg">{plan.name}</h3>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="lp-plan-price num text-3xl font-bold sm:text-4xl">
                      {plan.price}
                    </span>
                    <span className="lp-plan-period text-sm">{plan.period}</span>
                  </div>
                  <p className="lp-plan-desc mt-1 text-sm">{plan.desc}</p>
                  <ul className="mt-4 space-y-2 sm:mt-6">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2 text-sm">
                        <Check className="h-4 w-4 shrink-0 lp-plan-check" aria-hidden />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button
                    className="btn-press mt-6 h-11 w-full"
                    variant={plan.highlighted ? 'secondary' : 'outline'}
                    asChild
                  >
                    <Link href="/signup">{plan.cta}</Link>
                  </Button>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="faq" className="scroll-mt-24 px-4 py-14 sm:px-6 sm:py-16">
          <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-[0.8fr_1.2fr] md:gap-12">
            <Reveal>
              <p className="lp-eyebrow">PREGUNTAS FRECUENTES</p>
              <h2 className="mt-4">Lo que probablemente te preguntas</h2>
              <p className="mt-3 text-sm">
                ¿No encuentras tu respuesta? Escríbenos desde el formulario de registro.
              </p>
            </Reveal>
            <Reveal delay={0.06} className="lp-faq divide-y">
              {faqs.map((faq) => (
                <details key={faq.q} className="lp-faq-item py-4">
                  <summary className="lp-faq-q cursor-pointer font-medium">{faq.q}</summary>
                  <p className="mt-3 text-sm">{faq.a}</p>
                </details>
              ))}
            </Reveal>
          </div>
        </section>

        <GlowCta />
      </main>

      <footer className="lp-footer px-4 py-10 sm:px-6 sm:py-12">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-8 sm:grid-cols-[1.2fr_1fr_1fr]">
            <div>
              <span className="lp-brand">
                <span className="lp-brand-mark" aria-hidden="true">
                  S
                </span>
                Salkhi
              </span>
              <p className="mt-3 max-w-xs text-sm">
                Punto de venta multi-sucursal para comercios reales en Perú.
              </p>
            </div>
            {footerColumns.map((column) => (
              <nav key={column.title} aria-label={column.title}>
                <p className="lp-footer-title text-sm font-semibold">{column.title}</p>
                <ul className="mt-3 space-y-2">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      {link.href.startsWith('#') ? (
                        <a href={link.href} className="lp-footer-link text-sm">
                          {link.label}
                        </a>
                      ) : (
                        <Link href={link.href} className="lp-footer-link text-sm">
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
          <div className="lp-footer-bottom mt-10 flex flex-col gap-3 border-t pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
            <span>© {new Date().getFullYear()} Salkhi</span>
            <span className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <span>Datos encriptados</span>
              <span>Offline-first</span>
              <span>Soporte en español</span>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
