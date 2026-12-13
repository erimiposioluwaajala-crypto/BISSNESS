import React, { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { BrandLogo, BrandLogoMark } from './BrandLogo';

export type ActivePage = 'storefront' | 'admin';

interface HeaderProps {
  activePage: ActivePage;
  onNavigatePage: (page: ActivePage, sectionId?: string) => void;
  basketCount: number;
  onOpenBasket: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activePage,
  onNavigatePage,
  basketCount,
  onOpenBasket,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { label: string; page: ActivePage; section?: string }[] = [
    { label: 'Catalog', page: 'storefront', section: 'catalog' },
    { label: 'Quotation', page: 'storefront', section: 'enquiry-quote' },
    { label: 'About', page: 'storefront', section: 'about' },
    { label: 'Contact', page: 'storefront', section: 'contact' },
    { label: 'Admin', page: 'admin' },
  ];

  const handleNavClick = (page: ActivePage, section?: string) => {
    setMobileMenuOpen(false);
    onNavigatePage(page, section);
  };

  return (
    <header className="sticky top-0 z-40 bg-zinc-950/95 backdrop-blur-md border-b border-zinc-800 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('storefront', 'home');
          }}
          className="flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 rounded-lg"
          aria-label="AJALA BUILDING MATERIALS Home"
        >
          <span className="hidden sm:inline-flex">
            <BrandLogo variant="full" tone="dark" compact />
          </span>
          <span className="inline-flex sm:hidden items-center gap-2">
            <BrandLogoMark size={32} tone="dark" />
            <span className="flex flex-col leading-none">
              <span className="font-display font-extrabold text-sm tracking-wide text-white whitespace-nowrap">
                AJALA
              </span>
              <span className="font-display font-bold text-[8px] tracking-[0.12em] text-white whitespace-nowrap mt-0.5">
                BUILDING MATERIALS
              </span>
            </span>
          </span>
        </a>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-300" aria-label="Main navigation">
          {navItems.map((item) => {
            const isActive =
              (item.page === 'admin' && activePage === 'admin') ||
              (item.page === 'storefront' && activePage === 'storefront' && item.section === 'catalog');
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item.page, item.section)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  item.page === 'admin' && activePage === 'admin'
                    ? 'text-orange-500 border-orange-500'
                    : isActive
                    ? 'text-white border-transparent hover:border-orange-500 hover:text-white'
                    : 'border-transparent hover:text-white hover:border-orange-500'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action button + mobile menu trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenBasket}
            aria-label={`Enquiry Basket (${basketCount})`}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 bg-orange-600 hover:bg-orange-500 text-white text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span>
              <span className="hidden sm:inline">Enquiry </span>Basket
            </span>
            <span className="inline-flex items-center justify-center min-w-5 h-5 px-1 rounded bg-zinc-950/30 text-xs font-mono">
              {basketCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2 rounded-lg text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down nav */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-zinc-950 border-t border-zinc-800 px-4 py-3 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleNavClick(item.page, item.section)}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-200 hover:bg-zinc-900 hover:text-orange-500 transition-colors"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
};
