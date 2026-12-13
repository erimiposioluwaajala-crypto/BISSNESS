import React from 'react';
import {
  ArrowRight,
  Award,
  FileText,
  Headphones,
  PhoneCall,
  ShieldCheck,
  ShoppingCart,
  Truck,
} from 'lucide-react';
import { CATEGORY_IMAGE_MAP, IMG_HERO } from '../data/seedCatalog';
import { PRODUCT_CATEGORIES, ProductCategory, SiteContentRecord } from '../types';

interface HeroSectionProps {
  siteContent: SiteContentRecord;
  onShopNow: () => void;
  onRequestQuote: () => void;
  onContactUs: () => void;
  onSelectCategory: (category: ProductCategory) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  siteContent,
  onShopNow,
  onRequestQuote,
  onContactUs,
  onSelectCategory,
}) => {
  const trustPillars = [
    { icon: ShieldCheck, label: 'Premium Quality Materials' },
    { icon: Award, label: 'Affordable Prices' },
    { icon: Truck, label: 'Fast & Reliable Delivery' },
    { icon: Headphones, label: 'Professional Support' },
    { icon: ShieldCheck, label: 'Customer Satisfaction Guaranteed' },
  ];

  // Keep semantic full heading while visually pairing the slanted ribbon cleanly with "QUALITY BUILDING MATERIALS."
  const headingText = siteContent.heroHeading || 'YOUR TRUSTED PARTNER FOR QUALITY BUILDING MATERIALS.';
  const isDefaultHero = headingText.toUpperCase().startsWith('YOUR TRUSTED PARTNER FOR ');
  const visualMain = isDefaultHero ? headingText.slice('YOUR TRUSTED PARTNER FOR '.length) : headingText;
  const materialsIndex = visualMain.toUpperCase().lastIndexOf('MATERIALS');
  const headPrefix = materialsIndex > 0 ? visualMain.slice(0, materialsIndex) : visualMain;
  const headAccent = materialsIndex > 0 ? visualMain.slice(materialsIndex) : '';

  return (
    <section id="home" className="bg-zinc-950 text-white relative overflow-hidden">
      {/* Main Hero Banner */}
      <div className="relative min-h-[460px] lg:min-h-[500px] flex items-center">
        <img
          src={IMG_HERO}
          alt="AJALA BUILDING MATERIALS depot with stacked cement pallets and structural steel"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/90 to-zinc-950/35"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-zinc-950/40"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-14 w-full">
          <div className="max-w-3xl space-y-5">
            {isDefaultHero && (
              <div className="inline-block bg-orange-600 px-4 py-1.5 -skew-x-6 shadow-md" aria-hidden="true">
                <span className="block skew-x-6 font-display text-xs sm:text-sm font-extrabold tracking-wider text-zinc-950">
                  YOUR TRUSTED PARTNER FOR
                </span>
              </div>
            )}

            <h1 className="font-display text-3xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight leading-[1.05] [text-wrap:balance]">
              {isDefaultHero && <span className="sr-only">YOUR TRUSTED PARTNER FOR </span>}
              {headAccent ? (
                <>
                  <span className="text-white">{headPrefix}</span>
                  <span className="text-orange-500">{headAccent}</span>
                </>
              ) : (
                <span className="text-white">{headingText}</span>
              )}
            </h1>

            <p className="text-base sm:text-lg text-zinc-200 max-w-2xl leading-relaxed">
              {siteContent.heroDescription}
            </p>

            {/* Primary Hero CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={onShopNow}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-orange-600 hover:bg-orange-500 text-white font-display font-bold text-sm tracking-wide rounded-lg transition-colors shadow-lg shadow-orange-950/40 whitespace-nowrap shrink-0"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>SHOP NOW</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onRequestQuote}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-zinc-900/90 hover:bg-zinc-800 border border-orange-500/80 text-white font-display font-bold text-sm tracking-wide rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <FileText className="w-4 h-4 text-orange-500" />
                <span>REQUEST A QUOTE</span>
              </button>

              <button
                type="button"
                onClick={onContactUs}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-700 text-zinc-100 font-display font-bold text-sm tracking-wide rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <PhoneCall className="w-4 h-4 text-orange-500" />
                <span>CONTACT US</span>
              </button>
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-zinc-300">
              <span>
                Owned by: <strong className="text-white font-semibold">{siteContent.ownerName}</strong>
              </span>
              <span aria-hidden="true" className="hidden sm:inline text-orange-500">·</span>
              <span className="italic text-orange-400 font-medium">BUILD BETTER... LIVE BETTER...</span>
              <span aria-hidden="true" className="hidden sm:inline text-orange-500">·</span>
              <span>Retail &amp; Wholesale Supply Across Nigeria</span>
            </div>
          </div>
        </div>
      </div>

      {/* Products & Services Quick-Category Strip */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 -mt-5 pb-8">
        <div className="bg-white text-zinc-900 rounded-2xl shadow-xl border border-zinc-200 p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-zinc-100">
            <div className="flex items-center gap-3">
              <span className="w-2 h-6 bg-orange-600 rounded-sm" aria-hidden="true" />
              <h2 className="font-display text-base sm:text-lg font-extrabold tracking-tight text-zinc-950">
                OUR PRODUCTS &amp; SERVICES
              </h2>
            </div>
            <span className="text-xs text-zinc-500">
              14 Core Building Material Divisions · Click any category to browse stock
            </span>
          </div>

          <div className="mt-3.5 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
            {PRODUCT_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => onSelectCategory(category)}
                className="group text-left bg-zinc-50 hover:bg-orange-50 border border-zinc-200 hover:border-orange-500 rounded-xl p-2 transition-all flex flex-col gap-1.5"
              >
                <div className="aspect-[16/10] w-full rounded-lg overflow-hidden bg-zinc-200">
                  <img
                    src={CATEGORY_IMAGE_MAP[category]}
                    alt={category}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                </div>
                <span className="text-[11px] font-semibold text-zinc-900 group-hover:text-orange-700 leading-tight line-clamp-2">
                  {category}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 5-Pillar Value Bar */}
      <div className="bg-zinc-900 border-t border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {trustPillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.label} className="flex items-center gap-3 text-sm font-medium text-zinc-200">
                <div className="w-9 h-9 rounded-lg bg-orange-600/15 border border-orange-500/30 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-orange-500" />
                </div>
                <span className="leading-snug">{pillar.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
