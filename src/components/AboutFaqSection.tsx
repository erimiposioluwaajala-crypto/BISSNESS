import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  ChevronDown,
  Headphones,
  Palette,
  Star,
  X,
} from 'lucide-react';
import { FAQS, IMG_CEMENT_STEEL } from '../data/seedCatalog';
import { SiteContentRecord, TestimonialRecord } from '../types';

interface AboutFaqSectionProps {
  siteContent: SiteContentRecord;
  testimonials: TestimonialRecord[];
  onOpenBrandKit: () => void;
  onContactClick: () => void;
}

export const AboutFaqSection: React.FC<AboutFaqSectionProps> = ({
  siteContent,
  testimonials,
  onOpenBrandKit,
  onContactClick,
}) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  return (
    <>
      {/* About Us + Need Help Split (matches visual reference aesthetic) */}
      <section id="about" className="bg-zinc-950 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Image Column */}
            <div className="lg:col-span-4 rounded-2xl overflow-hidden border border-zinc-800 relative min-h-[260px]">
              <img
                src={IMG_CEMENT_STEEL}
                alt="AJALA BUILDING MATERIALS certified Portland cement and steel rebar stock"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <p className="text-xs font-mono text-orange-400">DIRECT DEPOT INVENTORY</p>
                <p className="font-display text-sm font-bold text-white">
                  Retail &amp; Wholesale Distribution Across Nigeria
                </p>
              </div>
            </div>

            {/* Middle About AJALA BUILDING MATERIALS Column */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-6 py-2">
              <div className="space-y-4">
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold italic tracking-tight">
                  About <span className="text-white">{siteContent.businessName}</span>
                </h2>
                <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                  {siteContent.aboutStory}
                </p>
              </div>

              <div className="space-y-4">
                <div className="inline-block bg-orange-600 px-5 py-2.5 -skew-x-6 shadow-md">
                  <span className="block skew-x-6 font-display text-xs sm:text-sm font-extrabold text-zinc-950">
                    Owned by: {siteContent.ownerName}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={onOpenBrandKit}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 border border-orange-500/70 text-white text-xs font-semibold rounded-lg transition-colors"
                  >
                    <Palette className="w-4 h-4 text-orange-500" />
                    <span>View Logo &amp; Brand Kit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLegalModal('terms')}
                    className="text-xs text-zinc-400 hover:text-white underline"
                  >
                    Terms of Supply
                  </button>
                  <button
                    type="button"
                    onClick={() => setLegalModal('privacy')}
                    className="text-xs text-zinc-400 hover:text-white underline"
                  >
                    Privacy Policy
                  </button>
                </div>
              </div>
            </div>

            {/* Right Orange "Need Help?" Card */}
            <div className="lg:col-span-3 bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-2xl p-6 flex flex-col justify-between shadow-xl">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center">
                  <Headphones className="w-6 h-6 text-white" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-display text-2xl font-extrabold italic">Need Help?</h3>
                  <p className="text-sm text-orange-50 leading-relaxed">
                    Our supply specialists and logistics desk are ready to prepare your Bill of Quantities quote.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onContactClick}
                className="mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-white text-zinc-950 hover:bg-zinc-950 hover:text-white font-display font-bold text-sm rounded-xl transition-colors"
              >
                <span>Contact Us Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Testimonials */}
          <div className="pt-8 border-t border-zinc-800 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-orange-500 uppercase tracking-wider">
                  Trusted by Nigerian Contractors &amp; Developers
                </p>
                <h3 className="font-display text-2xl font-bold text-white mt-1">
                  Client &amp; Site Engineer Testimonials
                </h3>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                <Award className="w-4 h-4 text-orange-500" />
                <span>Verified Project Supply Feedback</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-1 text-orange-500" aria-label={`${t.rating} out of 5 stars`}>
                      {Array.from({ length: t.rating }).map((_, idx) => (
                        <Star key={idx} className="w-4 h-4 fill-orange-500 text-orange-500" />
                      ))}
                    </div>
                    <p className="text-sm text-zinc-200 leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                  </div>
                  <footer className="pt-3 border-t border-zinc-800 text-xs">
                    <p className="font-semibold text-white">{t.authorName}</p>
                    <p className="text-zinc-400">
                      {t.role} · {t.company} · {t.location}
                    </p>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="bg-zinc-50 py-16 border-b border-zinc-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="text-center space-y-2">
            <p className="text-xs font-semibold text-orange-600 uppercase tracking-wider">
              Procurement &amp; Delivery Answers
            </p>
            <h2 className="font-display text-3xl font-extrabold text-zinc-950">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={item.question} className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-zinc-50 transition-colors"
                  >
                    <span className="font-display font-bold text-sm sm:text-base text-zinc-950">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-orange-600 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-zinc-600 leading-relaxed border-t border-zinc-100 pt-3">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Privacy Policy & Terms Modal */}
      {legalModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={legalModal === 'privacy' ? 'Privacy Policy' : 'Terms of Supply'}
        >
          <div className="bg-white text-zinc-900 rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto border border-zinc-200 shadow-2xl">
            <div className="sticky top-0 bg-zinc-950 text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">
                {legalModal === 'privacy'
                  ? 'Privacy Policy — AJALA BUILDING MATERIALS'
                  : 'Terms & Conditions of Supply — AJALA BUILDING MATERIALS'}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Close legal dialog"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-sm text-zinc-700 leading-relaxed">
              {legalModal === 'privacy' ? (
                <>
                  <p>
                    <strong>{siteContent.businessName}</strong> (owned by <strong>{siteContent.ownerName}</strong>)
                    respects your privacy and handles all customer contact details, delivery addresses, and quotation
                    records strictly for fulfilling building material orders and project quotations across Nigeria.
                  </p>
                  <p>
                    We never sell or share customer phone numbers, emails, or project locations with third-party
                    marketers. Location mapping on our Contact page uses Google Maps Platform subject to Google&apos;s
                    Privacy Policy and Maps End User Terms.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    1. <strong>Quotations &amp; Pricing:</strong> Standard catalog prices are denominated in Nigerian
                    Naira (₦). Formal quotations issued by {siteContent.businessName} are valid for 72 hours unless
                    otherwise stated due to mill cement and steel price fluctuations.
                  </p>
                  <p>
                    2. <strong>Delivery &amp; Site Offloading:</strong> Customers must ensure clear truck access to the
                    specified delivery site address. Verified tracking codes allow real-time dispatch monitoring.
                  </p>
                  <p>
                    3. <strong>Quality Guarantee:</strong> All materials should be inspected on arrival. Any factory
                    defect or quantity discrepancy must be reported immediately on the delivery waybill.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
