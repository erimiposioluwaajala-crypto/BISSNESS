export const PRODUCT_CATEGORIES = [
  'Cement',
  'Iron rods and steel',
  'Roofing sheets',
  'Roofing accessories',
  'Blocks and bricks',
  'Granite and sharp sand',
  'Plumbing materials',
  'Electrical materials',
  'Paints and accessories',
  'Tiles and flooring',
  'Doors and windows',
  'Ceiling materials',
  'Building tools',
  'Pipes and fittings',
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  description: string;
  unit: string;
  priceNgn: number;
  priceOnRequest: boolean;
  imageUrl: string;
  inStock: boolean;
  featured: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
  isSeedOnly?: boolean;
}

export interface BasketItem {
  product: Product;
  quantity: number;
}

export type EnquiryStatus = 'pending' | 'reviewed' | 'quoted' | 'resolved';

export interface EnquiryRecord {
  id: string;
  trackingCode: string;
  fullName: string;
  phone: string;
  email: string;
  location: string;
  productRequired: string;
  quantityRequired: string;
  deliveryAddress: string;
  message: string;
  status: EnquiryStatus;
  adminNotes: string;
  customerUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type QuotationStatus = 'pending' | 'quoted' | 'accepted' | 'declined';

export interface LineItemRecord {
  id: string;
  productId: string;
  productName: string;
  unit: string;
  quantity: number;
  unitPriceNgn: number;
  customerUid: string;
}

export interface QuotationRecord {
  id: string;
  trackingCode: string;
  customerName: string;
  phone: string;
  email: string;
  location: string;
  deliveryAddress: string;
  notes: string;
  itemsSummary: string;
  itemCount: number;
  estimatedTotalNgn: number;
  quotedTotalNgn: number;
  adminResponse: string;
  status: QuotationStatus;
  customerUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  items?: LineItemRecord[];
}

export type OrderStatus = 'pending' | 'confirmed' | 'dispatched' | 'delivered' | 'cancelled';
export type PaymentMethod = 'pay_on_delivery' | 'bank_transfer' | 'quote_order';

export interface OrderRecord {
  id: string;
  trackingCode: string;
  customerName: string;
  phone: string;
  email: string;
  deliveryAddress: string;
  city: string;
  preferredDate: string;
  itemsSummary: string;
  itemCount: number;
  totalAmountNgn: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  deliveryNotes: string;
  customerUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  items?: LineItemRecord[];
}

export interface OrderTrackingRecord {
  trackingCode: string;
  recordType: 'enquiry' | 'quotation' | 'order';
  status: string;
  city: string;
  itemCount: number;
  summaryLabel: string;
  updatedAt?: unknown;
}

export interface UserProfileRecord {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  defaultLocation: string;
  defaultAddress: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SiteContentRecord {
  businessName: string;
  ownerName: string;
  heroHeading: string;
  heroDescription: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  address: string;
  officeHours: string;
  aboutStory: string;
  updatedAt?: unknown;
}

export interface TestimonialRecord {
  id: string;
  authorName: string;
  role: string;
  company: string;
  location: string;
  quote: string;
  rating: number;
  createdAt?: unknown;
}
