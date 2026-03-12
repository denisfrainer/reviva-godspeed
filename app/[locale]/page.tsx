import { locales } from '@/i18n';
import { setRequestLocale } from 'next-intl/server';
import { HeroConversion } from '@/components/HeroConversion';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { FloatingWhatsApp } from '@/components/FloatingWhatsApp';

export const dynamic = 'force-static';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <main className="min-h-[100svh] w-full bg-black flex flex-col items-center justify-center font-sans tracking-tight overflow-hidden antialiased">
      <div className="w-full max-w-[480px] px-5 py-8 flex flex-col items-center relative">
        {/* Language Switcher */}
        <div className="w-full flex justify-end mb-6 z-50 relative">
          <LanguageSwitcher />
        </div>

        {/* Hero Conversion Area (Client Component) */}
        <HeroConversion />
      </div>

      {/* Floating WhatsApp Action Button */}
      <FloatingWhatsApp />
    </main>
  );
}
