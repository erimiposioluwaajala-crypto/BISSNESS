import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { MessageCircle } from 'lucide-react';
import { ADMIN_OWNER_EMAIL, auth, db, googleProvider } from './firebase';
import {
  DEFAULT_SITE_CONTENT,
  SEED_PRODUCTS,
  SEED_TESTIMONIALS,
} from './data/seedCatalog';
import {
  fetchProductsFromFirestore,
  fetchSiteContentFromFirestore,
  fetchTestimonialsFromFirestore,
  upsertUserProfile,
} from './services/firestoreService';
import {
  BasketItem,
  Product,
  ProductCategory,
  SiteContentRecord,
  TestimonialRecord,
  UserProfileRecord,
} from './types';
import { buildWhatsAppLink } from './utils/validation';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ActivePage, Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { CatalogSection } from './components/CatalogSection';
import { EnquiryQuoteSection, EnquiryTab } from './components/EnquiryQuoteSection';
import { AboutFaqSection } from './components/AboutFaqSection';
import { ContactMapSection } from './components/ContactMapSection';
import { BasketDrawer } from './components/BasketDrawer';
import { AdminDashboard } from './components/AdminDashboard';
import { BrandLogo } from './components/BrandLogo';
import { BrandKitModal } from './components/BrandKitModal';

const BASKET_STORAGE_KEY = 'ajala_enquiry_basket_v1';
const TRACKING_STORAGE_KEY = 'ajala_recent_tracking_v1';

export default function App() {
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const [activePage, setActivePage] = useState<ActivePage>('storefront');
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfileRecord | null>(null);

  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [siteContent, setSiteContent] = useState<SiteContentRecord>(DEFAULT_SITE_CONTENT);
  const [testimonials, setTestimonials] = useState<TestimonialRecord[]>(SEED_TESTIMONIALS);

  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [enquiryTab, setEnquiryTab] = useState<EnquiryTab>('enquiry');
  const [prefilledProduct, setPrefilledProduct] = useState('');

  const [basketOpen, setBasketOpen] = useState(false);
  const [brandKitOpen, setBrandKitOpen] = useState(false);

  const [basket, setBasket] = useState<BasketItem[]>(() => {
    try {
      const saved = localStorage.getItem(BASKET_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as BasketItem[]) : [];
    } catch {
      return [];
    }
  });

  const [recentTrackingCodes, setRecentTrackingCodes] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(TRACKING_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const onQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(BASKET_STORAGE_KEY, JSON.stringify(basket));
    } catch {
      // ignore storage failure
    }
  }, [basket]);

  const loadCatalogAndSite = useCallback(async () => {
    try {
      const [remoteProducts, remoteContent, remoteTestimonials] = await Promise.all([
        fetchProductsFromFirestore(),
        fetchSiteContentFromFirestore(),
        fetchTestimonialsFromFirestore(),
      ]);

      if (remoteProducts.length > 0) {
        const remoteIds = new Set(remoteProducts.map((p) => p.id));
        const remainingSeeds = SEED_PRODUCTS.filter((s) => !remoteIds.has(s.id));
        setProducts([...remoteProducts, ...remainingSeeds]);
      } else {
        setProducts(SEED_PRODUCTS);
      }

      if (remoteContent) {
        setSiteContent(remoteContent);
      }

      if (remoteTestimonials.length > 0) {
        setTestimonials(remoteTestimonials);
      }
    } catch {
      // Fallback to bundled seed data smoothly
    }
  }, []);

  useEffect(() => {
    void loadCatalogAndSite();
  }, [loadCatalogAndSite]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setIsAdmin(false);
        setUserProfile(null);
        return;
      }

      const emailVerified = Boolean(currentUser.emailVerified);
      let adminCheck = emailVerified && currentUser.email === ADMIN_OWNER_EMAIL;
      if (!adminCheck && emailVerified) {
        try {
          const adminDoc = await getDoc(doc(db, 'admins', currentUser.uid));
          adminCheck = adminDoc.exists();
        } catch {
          adminCheck = false;
        }
      }
      setIsAdmin(adminCheck);

      if (emailVerified) {
        try {
          const profile = await upsertUserProfile({
            uid: currentUser.uid,
            displayName: currentUser.displayName || 'Customer',
            email: currentUser.email || '',
          });
          setUserProfile(profile);
        } catch {
          // ignore profile load failure
        }
      }
    });
    return unsub;
  }, []);

  const handleSignIn = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const scrollToSection = (sectionId: string) => {
    window.requestAnimationFrame(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const handleNavigatePage = (page: ActivePage, sectionId?: string) => {
    setActivePage(page);
    if (page === 'storefront' && sectionId) {
      if (sectionId === 'enquiry-quote') {
        setEnquiryTab('quotation');
      }
      scrollToSection(sectionId);
    } else if (page === 'admin') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleAddToBasket = (product: Product, quantity = 1) => {
    setBasket((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [...prev, { product, quantity }];
    });
  };

  const handleUpdateBasketQty = (productId: string, quantity: number) => {
    setBasket((prev) =>
      prev.map((i) => (i.product.id === productId ? { ...i, quantity: Math.max(1, quantity) } : i))
    );
  };

  const handleRemoveFromBasket = (productId: string) => {
    setBasket((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const handleRecordSubmitted = (trackingCode: string) => {
    setRecentTrackingCodes((prev) => {
      const next = [trackingCode, ...prev.filter((c) => c !== trackingCode)].slice(0, 6);
      try {
        localStorage.setItem(TRACKING_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const whatsappUrl = buildWhatsAppLink(
    siteContent.whatsappNumber,
    `Hello ${siteContent.businessName}, I would like to request pricing for building materials.`
  );

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-white text-zinc-900">
        {mapsQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        <Header
          activePage={activePage}
          onNavigatePage={handleNavigatePage}
          basketCount={basket.length}
          onOpenBasket={() => setBasketOpen(true)}
        />

        {activePage === 'admin' ? (
          <AdminDashboard
            user={user}
            isAdmin={isAdmin}
            onSignIn={handleSignIn}
            products={products}
            onRefreshCatalog={loadCatalogAndSite}
            siteContent={siteContent}
            onSiteContentUpdated={setSiteContent}
            onExitAdmin={() => setActivePage('storefront')}
          />
        ) : (
          <main className="flex-1">
            <HeroSection
              siteContent={siteContent}
              onShopNow={() => scrollToSection('catalog')}
              onRequestQuote={() => {
                setEnquiryTab('quotation');
                scrollToSection('enquiry-quote');
              }}
              onContactUs={() => scrollToSection('contact')}
              onSelectCategory={(cat) => {
                setSelectedCategory(cat);
                scrollToSection('catalog');
              }}
            />

            <CatalogSection
              products={products}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              searchQuery={searchQuery}
              onSearchQueryChange={setSearchQuery}
              onAddToBasket={handleAddToBasket}
              onQuickEnquiryProduct={(product) => {
                setPrefilledProduct(product.name);
                setEnquiryTab('enquiry');
                scrollToSection('enquiry-quote');
              }}
            />

            <EnquiryQuoteSection
              activeTab={enquiryTab}
              onTabChange={setEnquiryTab}
              products={products}
              basket={basket}
              onAddToBasket={handleAddToBasket}
              onUpdateBasketQty={handleUpdateBasketQty}
              onRemoveFromBasket={handleRemoveFromBasket}
              onClearBasket={() => setBasket([])}
              prefilledProduct={prefilledProduct}
              userProfile={userProfile}
              recentTrackingCodes={recentTrackingCodes}
              onRecordSubmitted={handleRecordSubmitted}
            />

            <AboutFaqSection
              siteContent={siteContent}
              testimonials={testimonials}
              onOpenBrandKit={() => setBrandKitOpen(true)}
              onContactClick={() => scrollToSection('contact')}
            />

            <ContactMapSection
              siteContent={siteContent}
              onRecordSubmitted={handleRecordSubmitted}
            />
          </main>
        )}

        {/* Clean Footer */}
        <footer className="bg-zinc-950 text-zinc-400 border-t border-zinc-800 py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2">
              <BrandLogo variant="full" tone="dark" showSlogan compact />
              <p className="text-xs text-zinc-400">
                Owned by <strong className="text-white">{siteContent.ownerName}</strong> · Nigeria
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs">
              <button
                type="button"
                onClick={() => handleNavigatePage('storefront', 'catalog')}
                className="hover:text-white transition-colors"
              >
                Catalog
              </button>
              <button
                type="button"
                onClick={() => handleNavigatePage('storefront', 'enquiry-quote')}
                className="hover:text-white transition-colors"
              >
                Quotations &amp; Tracking
              </button>
              <button
                type="button"
                onClick={() => setBrandKitOpen(true)}
                className="hover:text-white transition-colors"
              >
                Brand &amp; Logo Kit
              </button>
              <button
                type="button"
                onClick={() => handleNavigatePage('admin')}
                className="hover:text-orange-500 transition-colors"
              >
                Admin Console
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 font-semibold"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp Sales</span>
              </a>
            </div>

            <p className="text-xs text-zinc-500">
              &copy; {new Date().getFullYear()} {siteContent.businessName}. All rights reserved.
            </p>
          </div>
        </footer>

        <BasketDrawer
          open={basketOpen}
          onClose={() => setBasketOpen(false)}
          basket={basket}
          onUpdateQty={handleUpdateBasketQty}
          onRemoveItem={handleRemoveFromBasket}
          onProceedToQuote={() => {
            setBasketOpen(false);
            setActivePage('storefront');
            setEnquiryTab('quotation');
            scrollToSection('enquiry-quote');
          }}
          user={user}
          userProfile={userProfile}
          onProfileUpdated={setUserProfile}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
        />

        <BrandKitModal
          open={brandKitOpen}
          onClose={() => setBrandKitOpen(false)}
          siteContent={siteContent}
        />
      </div>
    </ErrorBoundary>
  );
}
