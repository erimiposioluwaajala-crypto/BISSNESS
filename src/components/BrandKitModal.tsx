import React from 'react';
import { Download, X } from 'lucide-react';
import { BrandLogo, BrandLogoMark } from './BrandLogo';
import { SiteContentRecord } from '../types';

interface BrandKitModalProps {
  open: boolean;
  onClose: () => void;
  siteContent: SiteContentRecord;
}

function downloadSvgFile(filename: string, svgContent: string) {
  const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const TRANSPARENT_MAIN_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 110" fill="none">
  <rect x="20" y="34" width="7" height="21" rx="1" fill="#27272A"/>
  <rect x="41" y="31" width="7" height="24" rx="1" fill="#27272A"/>
  <rect x="30" y="25" width="8" height="30" rx="1" fill="#EA580C"/>
  <path d="M7 31L34 10L61 31" stroke="#F97316" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M44 16V10H51V21" fill="#EA580C"/>
  <path d="M17 56L34 19L51 56" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M23 45H45" stroke="#F97316" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M9 63C24 56 44 56 59 63" stroke="#F97316" stroke-width="3.8" stroke-linecap="round"/>
  <text x="78" y="47" font-family="Outfit, Arial, sans-serif" font-size="36" font-weight="800" fill="#FFFFFF" letter-spacing="1">AJALA</text>
  <text x="78" y="70" font-family="Outfit, Arial, sans-serif" font-size="17" font-weight="700" fill="#FFFFFF" letter-spacing="2.5">BUILDING MATERIALS</text>
  <text x="78" y="92" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="12" font-style="italic" fill="#F97316">BUILD BETTER... LIVE BETTER...</text>
</svg>`;

const ICON_ONLY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <rect width="64" height="64" rx="12" fill="#0B0C0E"/>
  <path d="M10 29L32 11L54 29" stroke="#F97316" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M36 14.5V10H43V20" fill="#EA580C"/>
  <path d="M18 46L32 19L46 46" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M23.5 38H40.5" stroke="#F97316" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M12 52C24 47.5 40 47.5 52 52" stroke="#F97316" stroke-width="3.5" stroke-linecap="round"/>
</svg>`;

export const BrandKitModal: React.FC<BrandKitModalProps> = ({ open, onClose, siteContent }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="AJALA BUILDING MATERIALS Brand Identity Kit"
    >
      <div className="bg-white text-zinc-900 rounded-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto border border-zinc-200 shadow-2xl">
        <div className="sticky top-0 z-10 bg-zinc-950 text-white px-6 py-4 flex items-center justify-between border-b border-zinc-800">
          <div>
            <h2 className="font-display text-lg font-bold tracking-tight">
              AJALA BUILDING MATERIALS — Official Brand & Collateral Kit
            </h2>
            <p className="text-xs text-zinc-400">
              Owner: {siteContent.ownerName} · Slogan: &ldquo;BUILD BETTER... LIVE BETTER...&rdquo;
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Brand Kit modal"
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-8">
          {/* Row 1: Main Logo, Transparent Logo, Mobile Icon, Favicon, Social Profile */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-zinc-950 rounded-xl p-6 flex flex-col justify-between border border-zinc-800">
              <div className="text-xs font-medium text-zinc-400 mb-4">Main Company Logo (Dark Canvas)</div>
              <div className="py-4 flex items-center justify-center">
                <BrandLogo variant="full" tone="dark" showSlogan />
              </div>
              <button
                type="button"
                onClick={() => downloadSvgFile('ajala-main-logo-transparent.svg', TRANSPARENT_MAIN_SVG)}
                className="mt-4 inline-flex items-center justify-center gap-2 px-3 py-2 bg-orange-600 hover:bg-orange-500 text-white text-xs font-semibold rounded-lg transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Download Transparent SVG
              </button>
            </div>

            <div className="rounded-xl p-6 flex flex-col justify-between border border-zinc-200 bg-[linear-gradient(45deg,#f4f4f5_25%,transparent_25%),linear-gradient(-45deg,#f4f4f5_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#f4f4f5_75%),linear-gradient(-45deg,transparent_75%,#f4f4f5_75%)] bg-[length:20px_20px] bg-[position:0_0,0_10px,10px_-10px,-10px_0]">
              <div className="text-xs font-medium text-zinc-600 mb-4">Transparent Light-Surface Variant</div>
              <div className="py-4 flex items-center justify-center">
                <BrandLogo variant="full" tone="light" showSlogan />
              </div>
              <p className="text-[11px] text-zinc-600 mt-4">
                High-contrast architectural &ldquo;A&rdquo; roof mark with safety-orange accents.
              </p>
            </div>

            <div className="bg-zinc-100 rounded-xl p-6 flex flex-col justify-between border border-zinc-200">
              <div className="text-xs font-medium text-zinc-600 mb-4">
                Mobile Icon, Favicon & Social Avatar
              </div>
              <div className="flex items-center justify-around gap-4 py-2">
                <div className="text-center">
                  <BrandLogo variant="icon" tone="dark" />
                  <p className="text-[11px] text-zinc-600 mt-2">Mobile & Favicon</p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-zinc-950 border-2 border-orange-500 flex items-center justify-center mx-auto">
                    <BrandLogoMark size={38} tone="dark" />
                  </div>
                  <p className="text-[11px] text-zinc-600 mt-2">Social Profile</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => downloadSvgFile('ajala-icon-favicon.svg', ICON_ONLY_SVG)}
                className="mt-4 inline-flex items-center justify-center gap-2 px-3 py-2 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold rounded-lg transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Download Icon / Favicon SVG
              </button>
            </div>
          </div>

          {/* Row 2: Business Card Branding (Front & Back) */}
          <div className="space-y-3">
            <h3 className="font-display text-sm font-bold text-zinc-900">
              Official Business Card Branding (Front & Back)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Front */}
              <div className="bg-zinc-950 text-white rounded-xl p-6 border border-zinc-800 flex flex-col justify-between min-h-[190px] relative overflow-hidden">
                <div className="absolute right-0 top-0 bottom-0 w-2 bg-orange-600" />
                <BrandLogo variant="full" tone="dark" showSlogan />
                <div className="mt-6 pt-4 border-t border-zinc-800 flex items-end justify-between gap-4">
                  <div>
                    <p className="font-display text-sm font-bold text-white">{siteContent.ownerName}</p>
                    <p className="text-xs text-orange-500 font-medium">Owner &amp; Managing Director</p>
                  </div>
                  <div className="text-right text-[11px] text-zinc-300 font-mono tabular-nums space-y-0.5">
                    <p>{siteContent.phone}</p>
                    <p>{siteContent.email}</p>
                  </div>
                </div>
              </div>

              {/* Back */}
              <div className="bg-white text-zinc-900 rounded-xl p-6 border border-zinc-300 flex flex-col justify-between min-h-[190px] relative overflow-hidden">
                <div className="absolute left-0 top-0 right-0 h-2 bg-zinc-950" />
                <div className="flex items-center justify-between pt-2">
                  <BrandLogo variant="full" tone="light" compact />
                  <span className="text-[11px] font-semibold text-orange-600">Retail &amp; Wholesale</span>
                </div>
                <div className="text-xs text-zinc-600 space-y-1">
                  <p className="font-semibold text-zinc-900">Core Supply Categories</p>
                  <p>Cement · High-Yield Iron Rods · Stone-Coated Roofing · Plumbing · Electrical · Tiles &amp; Paints</p>
                </div>
                <div className="pt-3 border-t border-zinc-200 flex items-center justify-between text-[11px] text-zinc-500">
                  <span className="truncate">{siteContent.address}</span>
                  <span className="font-semibold text-zinc-900 whitespace-nowrap ml-2">Nigeria</span>
                </div>
              </div>
            </div>
          </div>

          {/* Row 3: Company Letterhead Branding */}
          <div className="space-y-3">
            <h3 className="font-display text-sm font-bold text-zinc-900">
              Official Company Letterhead Template
            </h3>
            <div className="bg-white border border-zinc-300 rounded-xl overflow-hidden shadow-sm">
              <div className="bg-zinc-950 text-white px-8 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b-4 border-orange-600">
                <BrandLogo variant="full" tone="dark" showSlogan />
                <div className="text-xs text-zinc-300 sm:text-right space-y-0.5">
                  <p className="font-semibold text-white">Proprietor: {siteContent.ownerName}</p>
                  <p className="font-mono tabular-nums">{siteContent.phone} · {siteContent.email}</p>
                </div>
              </div>
              <div className="p-8 space-y-4 text-xs text-zinc-600">
                <div className="flex justify-between font-mono text-zinc-500">
                  <span>REF: AJL/QT/2026/001</span>
                  <span>DATE: 13 DECEMBER 2026</span>
                </div>
                <p className="font-semibold text-zinc-900 text-sm">PROFORMA QUOTATION &amp; SUPPLY CONFIRMATION</p>
                <p className="leading-relaxed">
                  All structural materials supplied by AJALA BUILDING MATERIALS meet SON/MANCAP quality standards
                  and are dispatched directly from our certified depots across Nigeria.
                </p>
                <div className="pt-6 border-t border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-zinc-500">
                  <span>{siteContent.address}</span>
                  <span className="font-semibold text-orange-600">BUILD BETTER... LIVE BETTER...</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
