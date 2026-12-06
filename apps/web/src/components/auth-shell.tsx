'use client';

import { ThemeToggle } from '@/components/theme-toggle';
import Link from 'next/link';
import type { ReactNode } from 'react';

interface AuthShellProps {
  title: string;
  subtitle: string;
  eyebrow: string;
  headline: ReactNode;
  description: string;
  chips: string[];
  note: { title: string; text: string };
  footer: ReactNode;
  children: ReactNode;
}

export function AuthShell({
  title,
  subtitle,
  eyebrow,
  headline,
  description,
  chips,
  note,
  footer,
  children,
}: AuthShellProps) {
  return (
    <div className="auth-shell">
      <section className="auth-story">
        <div className="auth-story-inner">
          <Link href="/" className="auth-brand" aria-label="Salkhi, inicio">
            <span className="auth-mark" aria-hidden="true">
              S
            </span>
            Salkhi
          </Link>

          <div className="auth-story-copy">
            <p className="auth-eyebrow">{eyebrow}</p>
            <h1>{headline}</h1>
            <p>{description}</p>
            <ul className="auth-chips">
              {chips.map((chip) => (
                <li key={chip}>
                  <span className="auth-chip-dot" aria-hidden="true" />
                  {chip}
                </li>
              ))}
            </ul>
          </div>

          <div className="auth-note">
            <b>{note.title}</b>
            <p>{note.text}</p>
          </div>
        </div>
      </section>

      <section className="auth-form-side">
        <div className="auth-toggle">
          <ThemeToggle />
        </div>
        <div className="auth-card">
          <Link href="/" className="auth-card-brand" aria-label="Salkhi, inicio">
            <span className="auth-mark" aria-hidden="true">
              S
            </span>
            Salkhi
          </Link>
          <h2>{title}</h2>
          <p>{subtitle}</p>
          {children}
          <div className="auth-footer">{footer}</div>
        </div>
      </section>
    </div>
  );
}
