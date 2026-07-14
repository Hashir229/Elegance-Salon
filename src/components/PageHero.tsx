import type { ReactNode } from "react";

export function PageHero({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <section className="relative pt-36 pb-20 bg-gradient-to-br from-blush/40 via-champagne to-background overflow-hidden">
      <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full bg-accent/20 blur-3xl animate-float" />
      <div className="absolute -bottom-32 -left-20 w-96 h-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="relative max-w-7xl mx-auto px-5 lg:px-8 text-center animate-fade-up">
        <h1 className="font-display text-5xl md:text-6xl text-primary">{title}</h1>
        {subtitle && <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">{subtitle}</p>}
        {children}
      </div>
      <svg className="absolute -bottom-1 inset-x-0 w-full h-16 text-background" viewBox="0 0 1440 80" preserveAspectRatio="none">
        <path fill="currentColor" d="M0,40 C360,100 1080,0 1440,50 L1440,80 L0,80 Z" />
      </svg>
    </section>
  );
}
