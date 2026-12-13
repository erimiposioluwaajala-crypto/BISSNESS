import { BasketItem, Product, ProductCategory, PRODUCT_CATEGORIES } from '../types';

export const LIMITS = {
  idMax: 128,
  skuMax: 40,
  nameMax: 120,
  descriptionMax: 800,
  unitMax: 40,
  imageUrlMax: 2048,
  phoneMin: 7,
  phoneMax: 32,
  emailMax: 160,
  locationMax: 120,
  addressMax: 300,
  productRequiredMax: 160,
  quantityRequiredMax: 80,
  messageMax: 1500,
  summaryMax: 1000,
} as const;

export const ID_PATTERN = /^[a-zA-Z0-9_\-]+$/;
export const TRACKING_CODE_PATTERN = /^AJL-[0-9]{4}-[A-Z0-9]{4,8}$/;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function formatNaira(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) {
    return '₦0';
  }
  return `₦${Math.round(amount).toLocaleString('en-NG')}`;
}

export function generateSafeId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20) || 'doc';
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  const stamp = Date.now().toString(36).toUpperCase();
  return `${cleanPrefix}_${stamp}_${rand}`;
}

export function generateTrackingCode(year = 2026): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `AJL-${year}-${suffix}`;
}

export function buildWhatsAppLink(rawNumber: string, text: string): string {
  const digits = rawNumber.replace(/[^0-9]/g, '');
  const normalized = digits.startsWith('0') ? `234${digits.slice(1)}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

export function summarizeBasketItems(items: BasketItem[]): {
  itemsSummary: string;
  itemCount: number;
  estimatedTotalNgn: number;
  hasUnpricedItems: boolean;
} {
  let itemCount = 0;
  let estimatedTotalNgn = 0;
  let hasUnpricedItems = false;

  const parts = items.map((entry) => {
    const qty = Math.max(1, Math.floor(entry.quantity));
    itemCount += 1;
    if (entry.product.priceOnRequest || entry.product.priceNgn <= 0) {
      hasUnpricedItems = true;
    } else {
      estimatedTotalNgn += entry.product.priceNgn * qty;
    }
    return `${entry.product.name} (${qty} × ${entry.product.unit})`;
  });

  return {
    itemsSummary: parts.join(', ').slice(0, LIMITS.summaryMax),
    itemCount,
    estimatedTotalNgn,
    hasUnpricedItems,
  };
}

export function filterCatalogProducts(
  products: Product[],
  selectedCategory: ProductCategory | 'All',
  searchQuery: string
): Product[] {
  const q = searchQuery.trim().toLowerCase();
  return products.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    if (!matchesCategory) return false;
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.sku.toLowerCase().includes(q)
    );
  });
}

export function validateEnquiryInput(input: {
  fullName: string;
  phone: string;
  email: string;
  location: string;
  productRequired: string;
  quantityRequired: string;
  deliveryAddress: string;
  message: string;
}): string | null {
  if (input.fullName.trim().length < 2 || input.fullName.trim().length > LIMITS.nameMax) {
    return 'Please enter your full name (2–120 characters).';
  }
  const phoneClean = input.phone.trim();
  if (phoneClean.length < LIMITS.phoneMin || phoneClean.length > LIMITS.phoneMax) {
    return 'Please enter a valid phone number.';
  }
  const emailClean = input.email.trim();
  if (!EMAIL_PATTERN.test(emailClean) || emailClean.length > LIMITS.emailMax) {
    return 'Please enter a valid email address.';
  }
  if (input.location.trim().length < 2 || input.location.trim().length > LIMITS.locationMax) {
    return 'Please enter your city or state location.';
  }
  if (input.productRequired.trim().length < 2 || input.productRequired.trim().length > LIMITS.productRequiredMax) {
    return 'Please specify the building material required.';
  }
  if (input.quantityRequired.trim().length < 1 || input.quantityRequired.trim().length > LIMITS.quantityRequiredMax) {
    return 'Please specify the quantity required.';
  }
  if (input.deliveryAddress.trim().length < 4 || input.deliveryAddress.trim().length > LIMITS.addressMax) {
    return 'Please enter a complete delivery site address.';
  }
  if (input.message.trim().length > LIMITS.messageMax) {
    return 'Additional message cannot exceed 1,500 characters.';
  }
  return null;
}

export function validateProductInput(input: {
  sku: string;
  name: string;
  category: string;
  description: string;
  unit: string;
  priceNgn: number;
  priceOnRequest: boolean;
  imageUrl: string;
}): string | null {
  if (input.sku.trim().length < 2 || input.sku.trim().length > LIMITS.skuMax) {
    return 'SKU must be 2–40 characters.';
  }
  if (input.name.trim().length < 2 || input.name.trim().length > LIMITS.nameMax) {
    return 'Product name must be 2–120 characters.';
  }
  if (!PRODUCT_CATEGORIES.includes(input.category as ProductCategory)) {
    return 'Please select a valid building material category.';
  }
  if (input.description.trim().length < 5 || input.description.trim().length > LIMITS.descriptionMax) {
    return 'Product description must be 5–800 characters.';
  }
  if (input.unit.trim().length < 1 || input.unit.trim().length > LIMITS.unitMax) {
    return 'Unit of measure must be 1–40 characters.';
  }
  if (!input.priceOnRequest && (!Number.isFinite(input.priceNgn) || input.priceNgn < 0)) {
    return 'Price must be 0 or greater.';
  }
  if (input.imageUrl.trim().length < 1 || input.imageUrl.trim().length > LIMITS.imageUrlMax) {
    return 'A valid product image URL is required (max 2,048 characters).';
  }
  return null;
}
