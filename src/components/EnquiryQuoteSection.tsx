import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  FileSpreadsheet,
  MapPin,
  PackageSearch,
  Plus,
  Send,
  Trash2,
  Truck,
} from 'lucide-react';
import {
  BasketItem,
  OrderTrackingRecord,
  PaymentMethod,
  Product,
  UserProfileRecord,
} from '../types';
import {
  lookupTrackingCode,
  submitEnquiry,
  submitOrderRequest,
  submitQuotationRequest,
} from '../services/firestoreService';
import {
  formatNaira,
  summarizeBasketItems,
  TRACKING_CODE_PATTERN,
  validateEnquiryInput,
} from '../utils/validation';

export type EnquiryTab = 'enquiry' | 'quotation' | 'tracking';

interface EnquiryQuoteSectionProps {
  activeTab: EnquiryTab;
  onTabChange: (tab: EnquiryTab) => void;
  products: Product[];
  basket: BasketItem[];
  onAddToBasket: (product: Product, quantity: number) => void;
  onUpdateBasketQty: (productId: string, quantity: number) => void;
  onRemoveFromBasket: (productId: string) => void;
  onClearBasket: () => void;
  prefilledProduct: string;
  userProfile: UserProfileRecord | null;
  recentTrackingCodes: string[];
  onRecordSubmitted: (trackingCode: string) => void;
}

export const EnquiryQuoteSection: React.FC<EnquiryQuoteSectionProps> = ({
  activeTab,
  onTabChange,
  products,
  basket,
  onAddToBasket,
  onUpdateBasketQty,
  onRemoveFromBasket,
  onClearBasket,
  prefilledProduct,
  userProfile,
  recentTrackingCodes,
  onRecordSubmitted,
}) => {
  // Tab 1: Customer Enquiry Form state
  const [enqName, setEnqName] = useState('');
  const [enqPhone, setEnqPhone] = useState('');
  const [enqEmail, setEnqEmail] = useState('');
  const [enqLocation, setEnqLocation] = useState('');
  const [enqProduct, setEnqProduct] = useState('');
  const [enqQuantity, setEnqQuantity] = useState('');
  const [enqAddress, setEnqAddress] = useState('');
  const [enqMessage, setEnqMessage] = useState('');
  const [enqSubmitting, setEnqSubmitting] = useState(false);
  const [enqError, setEnqError] = useState<string | null>(null);
  const [enqSuccessCode, setEnqSuccessCode] = useState<string | null>(null);

  // Tab 2: Quotation & Order Request state
  const [selectedAddProductId, setSelectedAddProductId] = useState<string>(products[0]?.id || '');
  const [selectedAddQty, setSelectedAddQty] = useState<number>(10);
  const [quoteMode, setQuoteMode] = useState<'quotation' | 'order'>('quotation');
  const [qName, setQName] = useState('');
  const [qPhone, setQPhone] = useState('');
  const [qEmail, setQEmail] = useState('');
  const [qLocation, setQLocation] = useState('');
  const [qAddress, setQAddress] = useState('');
  const [qDate, setQDate] = useState('');
  const [qPayment, setQPayment] = useState<PaymentMethod>('pay_on_delivery');
  const [qNotes, setQNotes] = useState('');
  const [qSubmitting, setQSubmitting] = useState(false);
  const [qError, setQError] = useState<string | null>(null);
  const [qSuccessCode, setQSuccessCode] = useState<string | null>(null);

  // Tab 3: Tracking Lookup state
  const [trackInput, setTrackInput] = useState('');
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [trackResult, setTrackResult] = useState<OrderTrackingRecord | null>(null);

  useEffect(() => {
    if (prefilledProduct) {
      setEnqProduct(prefilledProduct);
    }
  }, [prefilledProduct]);

  useEffect(() => {
    if (userProfile) {
      setEnqName((prev) => prev || userProfile.displayName);
      setEnqEmail((prev) => prev || userProfile.email);
      setEnqPhone((prev) => prev || userProfile.phone);
      setEnqLocation((prev) => prev || userProfile.defaultLocation);
      setEnqAddress((prev) => prev || userProfile.defaultAddress);

      setQName((prev) => prev || userProfile.displayName);
      setQEmail((prev) => prev || userProfile.email);
      setQPhone((prev) => prev || userProfile.phone);
      setQLocation((prev) => prev || userProfile.defaultLocation);
      setQAddress((prev) => prev || userProfile.defaultAddress);
    }
  }, [userProfile]);

  useEffect(() => {
    if (!selectedAddProductId && products.length > 0) {
      setSelectedAddProductId(products[0].id);
    }
  }, [products, selectedAddProductId]);

  const basketSummary = summarizeBasketItems(basket);

  const handleSubmitEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnqError(null);
    setEnqSuccessCode(null);

    const validationError = validateEnquiryInput({
      fullName: enqName,
      phone: enqPhone,
      email: enqEmail,
      location: enqLocation,
      productRequired: enqProduct,
      quantityRequired: enqQuantity,
      deliveryAddress: enqAddress,
      message: enqMessage,
    });

    if (validationError) {
      setEnqError(validationError);
      return;
    }

    setEnqSubmitting(true);
    try {
      const res = await submitEnquiry({
        fullName: enqName,
        phone: enqPhone,
        email: enqEmail,
        location: enqLocation,
        productRequired: enqProduct,
        quantityRequired: enqQuantity,
        deliveryAddress: enqAddress,
        message: enqMessage,
      });
      setEnqSuccessCode(res.trackingCode);
      onRecordSubmitted(res.trackingCode);
      setEnqProduct('');
      setEnqQuantity('');
      setEnqMessage('');
    } catch (err) {
      setEnqError(
        err instanceof Error ? 'Unable to submit enquiry right now. Please try again.' : 'Submission failed.'
      );
    } finally {
      setEnqSubmitting(false);
    }
  };

  const handleSubmitQuoteOrOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setQError(null);
    setQSuccessCode(null);

    if (basket.length === 0) {
      setQError('Please add at least one building material to your list before submitting.');
      return;
    }

    const validationError = validateEnquiryInput({
      fullName: qName,
      phone: qPhone,
      email: qEmail,
      location: qLocation,
      productRequired: 'Multi-item Quotation',
      quantityRequired: `${basket.length} line(s)`,
      deliveryAddress: qAddress,
      message: qNotes,
    });

    if (validationError) {
      setQError(validationError);
      return;
    }

    setQSubmitting(true);
    try {
      const res =
        quoteMode === 'quotation'
          ? await submitQuotationRequest({
              customerName: qName,
              phone: qPhone,
              email: qEmail,
              location: qLocation,
              deliveryAddress: qAddress,
              notes: qNotes,
              items: basket,
            })
          : await submitOrderRequest({
              customerName: qName,
              phone: qPhone,
              email: qEmail,
              deliveryAddress: qAddress,
              city: qLocation,
              preferredDate: qDate || 'Next available dispatch',
              paymentMethod: qPayment,
              deliveryNotes: qNotes,
              items: basket,
            });
      setQSuccessCode(res.trackingCode);
      onRecordSubmitted(res.trackingCode);
      onClearBasket();
      setQNotes('');
    } catch {
      setQError('Unable to submit your request. Please verify your details and try again.');
    } finally {
      setQSubmitting(false);
    }
  };

  const handleLookupCode = async (codeOverride?: string) => {
    const code = (codeOverride ?? trackInput).trim().toUpperCase();
    setTrackError(null);
    setTrackResult(null);

    if (!TRACKING_CODE_PATTERN.test(code)) {
      setTrackError('Please enter a valid tracking code (for example: AJL-2026-AB12CD).');
      return;
    }

    setTrackLoading(true);
    try {
      const found = await lookupTrackingCode(code);
      if (!found) {
        setTrackError(`No record found for tracking code ${code}.`);
      } else {
        setTrackResult(found);
      }
    } catch {
      setTrackError('Unable to look up tracking status right now.');
    } finally {
      setTrackLoading(false);
    }
  };

  const statusSteps = (record: OrderTrackingRecord) => {
    if (record.recordType === 'order') {
      return ['pending', 'confirmed', 'dispatched', 'delivered'];
    }
    if (record.recordType === 'quotation') {
      return ['pending', 'quoted', 'accepted'];
    }
    return ['pending', 'reviewed', 'quoted', 'resolved'];
  };

  return (
    <section id="enquiry-quote" className="bg-white py-16 border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-orange-600 uppercase">
              Direct Supply Desk &amp; Dispatch
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-zinc-950 tracking-tight">
              Submit an Enquiry, Request a Quote, or Track Delivery
            </h2>
            <p className="text-sm sm:text-base text-zinc-600">
              Every submission is logged directly with our sales and dispatch team for transparent Naira pricing and
              site delivery scheduling.
            </p>
          </div>

          {/* Segmented Tab Controls */}
          <div
            className="inline-flex p-1 bg-zinc-100 rounded-xl border border-zinc-200 self-start"
            role="tablist"
            aria-label="Enquiry, quotation, and order tracking tabs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'enquiry'}
              onClick={() => onTabChange('enquiry')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'enquiry'
                  ? 'bg-zinc-950 text-white shadow-sm'
                  : 'text-zinc-700 hover:text-zinc-950'
              }`}
            >
              <ClipboardList className="w-4 h-4 text-orange-500" />
              <span>Customer Enquiry</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'quotation'}
              onClick={() => onTabChange('quotation')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'quotation'
                  ? 'bg-zinc-950 text-white shadow-sm'
                  : 'text-zinc-700 hover:text-zinc-950'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4 text-orange-500" />
              <span>Quotation &amp; Order ({basket.length})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'tracking'}
              onClick={() => onTabChange('tracking')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'tracking'
                  ? 'bg-zinc-950 text-white shadow-sm'
                  : 'text-zinc-700 hover:text-zinc-950'
              }`}
            >
              <PackageSearch className="w-4 h-4 text-orange-500" />
              <span>Track Order</span>
            </button>
          </div>
        </div>

        {/* TAB 1: CUSTOMER ENQUIRY SYSTEM */}
        {activeTab === 'enquiry' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSubmitEnquiry}
              className="lg:col-span-8 bg-zinc-50 border border-zinc-200 rounded-2xl p-6 sm:p-8 space-y-5"
              noValidate
            >
              <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
                <div>
                  <h3 className="font-display text-xl font-bold text-zinc-950">
                    Material Enquiry Form
                  </h3>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Fields marked with * are required for an accurate site quote.
                  </p>
                </div>
              </div>

              {enqError && (
                <div
                  role="alert"
                  className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-xl text-sm font-medium"
                >
                  {enqError}
                </div>
              )}

              {enqSuccessCode && (
                <div
                  role="status"
                  className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-4 rounded-xl space-y-2"
                >
                  <div className="flex items-center gap-2 font-semibold text-sm">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>Enquiry Submitted Successfully!</span>
                  </div>
                  <p className="text-xs sm:text-sm text-emerald-800">
                    Your enquiry has been saved for MR AJALA BABATUNDE ELIEGHA&apos;s team. Reference Tracking Code:{' '}
                    <strong className="font-mono bg-white px-2 py-0.5 rounded border border-emerald-300">
                      {enqSuccessCode}
                    </strong>
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setTrackInput(enqSuccessCode);
                      onTabChange('tracking');
                      void handleLookupCode(enqSuccessCode);
                    }}
                    className="text-xs font-semibold text-emerald-900 underline hover:text-emerald-700"
                  >
                    Track this enquiry status →
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="enq-fullname" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="enq-fullname"
                    type="text"
                    required
                    value={enqName}
                    onChange={(e) => setEnqName(e.target.value)}
                    placeholder="e.g. Engr. Adewale Bello"
                    className="w-full px-3.5 py-2.5 bg-white border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label htmlFor="enq-phone" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    id="enq-phone"
                    type="tel"
                    required
                    value={enqPhone}
                    onChange={(e) => setEnqPhone(e.target.value)}
                    placeholder="e.g. +234 803 123 4567"
                    className="w-full px-3.5 py-2.5 bg-white border border-zinc-300 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="enq-email" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    Email Address *
                  </label>
                  <input
                    id="enq-email"
                    type="email"
                    required
                    value={enqEmail}
                    onChange={(e) => setEnqEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full px-3.5 py-2.5 bg-white border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                <div>
                  <label htmlFor="enq-location" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    Location (City / State) *
                  </label>
                  <input
                    id="enq-location"
                    type="text"
                    required
                    value={enqLocation}
                    onChange={(e) => setEnqLocation(e.target.value)}
                    placeholder="e.g. Ikeja, Lagos"
                    className="w-full px-3.5 py-2.5 bg-white border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="enq-product" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    Product Required *
                  </label>
                  <input
                    id="enq-product"
                    type="text"
                    list="ajala-products-datalist"
                    required
                    value={enqProduct}
                    onChange={(e) => setEnqProduct(e.target.value)}
                    placeholder="e.g. Portland Limestone Cement"
                    className="w-full px-3.5 py-2.5 bg-white border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  <datalist id="ajala-products-datalist">
                    {products.map((p) => (
                      <option key={p.id} value={p.name} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label htmlFor="enq-quantity" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    Quantity Required *
                  </label>
                  <input
                    id="enq-quantity"
                    type="text"
                    required
                    value={enqQuantity}
                    onChange={(e) => setEnqQuantity(e.target.value)}
                    placeholder="e.g. 250 Bags / 5 Tons"
                    className="w-full px-3.5 py-2.5 bg-white border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="enq-address" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Delivery Site Address *
                </label>
                <input
                  id="enq-address"
                  type="text"
                  required
                  value={enqAddress}
                  onChange={(e) => setEnqAddress(e.target.value)}
                  placeholder="Street, estate, landmark, and LGA for site offloading"
                  className="w-full px-3.5 py-2.5 bg-white border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label htmlFor="enq-message" className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  Additional Message
                </label>
                <textarea
                  id="enq-message"
                  rows={3}
                  value={enqMessage}
                  onChange={(e) => setEnqMessage(e.target.value)}
                  placeholder="Preferred delivery window, truck access notes, or custom dimensions..."
                  className="w-full px-3.5 py-2.5 bg-white border border-zinc-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <button
                type="submit"
                disabled={enqSubmitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-orange-600 hover:bg-orange-500 disabled:bg-orange-400 text-white font-display font-bold text-sm tracking-wide rounded-xl transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>{enqSubmitting ? 'SUBMITTING ENQUIRY...' : 'SUBMIT ENQUIRY'}</span>
              </button>
            </form>

            {/* Right Sidebar: Direct Bulk & Dispatch Guidance */}
            <aside className="lg:col-span-4 bg-zinc-950 text-white rounded-2xl p-6 sm:p-8 space-y-6 border border-zinc-800">
              <div className="space-y-2">
                <span className="text-xs font-semibold text-orange-500 uppercase tracking-wider">
                  Bulk &amp; Project Desk
                </span>
                <h3 className="font-display text-xl font-bold">
                  Need Multi-Material Pricing?
                </h3>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Building a full structure or estate? Switch to the Quotation &amp; Order tab to bundle cement, iron
                  rods, roofing, and plumbing supplies in one formal request.
                </p>
              </div>

              <div className="space-y-3 pt-4 border-t border-zinc-800 text-sm">
                <div className="flex items-start gap-3">
                  <Truck className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Direct Tipper &amp; Flatbed Fleet</p>
                    <p className="text-xs text-zinc-400">Coordinated site offloading across Lagos, Ogun, Oyo &amp; Abuja.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Verified Factory Weight &amp; Gauge</p>
                    <p className="text-xs text-zinc-400">Guaranteed 50kg cement bags &amp; BS4449 certified steel.</p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onTabChange('quotation')}
                className="w-full py-3 px-4 bg-white text-zinc-950 hover:bg-orange-500 hover:text-white font-semibold text-sm rounded-xl transition-colors"
              >
                Open Multi-Item Quotation Builder
              </button>
            </aside>
          </div>
        )}

        {/* TAB 2: MULTI-ITEM QUOTATION & DELIVERY ORDER SYSTEM */}
        {activeTab === 'quotation' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Material Selector & Line Items */}
            <div className="lg:col-span-6 bg-zinc-50 border border-zinc-200 rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-zinc-950">
                    1. Select Building Materials &amp; Quantities
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Add materials from our catalog or adjust quantities below.
                  </p>
                </div>
              </div>

              {/* Add item bar */}
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="flex-1">
                  <label htmlFor="quote-add-product" className="sr-only">
                    Select building material
                  </label>
                  <select
                    id="quote-add-product"
                    value={selectedAddProductId}
                    onChange={(e) => setSelectedAddProductId(e.target.value)}
                    className="w-full px-3 py-2.5 bg-white border border-zinc-300 rounded-xl text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.priceOnRequest ? 'Price on Request' : formatNaira(p.priceNgn)})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <label htmlFor="quote-add-qty" className="sr-only">
                    Quantity
                  </label>
                  <input
                    id="quote-add-qty"
                    type="number"
                    min={1}
                    max={100000}
                    value={selectedAddQty}
                    onChange={(e) => setSelectedAddQty(Math.max(1, Number(e.target.value) || 1))}
                    className="w-24 px-3 py-2.5 bg-white border border-zinc-300 rounded-xl text-sm font-mono tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const found = products.find((p) => p.id === selectedAddProductId);
                      if (found) onAddToBasket(found, selectedAddQty);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-zinc-950 hover:bg-orange-600 text-white text-xs font-semibold rounded-xl transition-colors whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Item</span>
                  </button>
                </div>
              </div>

              {/* Current Selected Materials */}
              {basket.length === 0 ? (
                <div className="bg-white border border-dashed border-zinc-300 rounded-xl p-8 text-center text-sm text-zinc-500">
                  Your quotation list is empty. Use the selector above or click &ldquo;Add to Enquiry&rdquo; on any
                  product in the catalog.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                  {basket.map((entry) => (
                    <div
                      key={entry.product.id}
                      className="bg-white border border-zinc-200 rounded-xl p-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-zinc-950 truncate">{entry.product.name}</p>
                        <p className="text-xs text-zinc-500 font-mono tabular-nums">
                          {entry.product.priceOnRequest
                            ? 'Request Price'
                            : `${formatNaira(entry.product.priceNgn)} / ${entry.product.unit}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <input
                          type="number"
                          min={1}
                          max={100000}
                          aria-label={`Quantity for ${entry.product.name}`}
                          value={entry.quantity}
                          onChange={(e) =>
                            onUpdateBasketQty(entry.product.id, Math.max(1, Number(e.target.value) || 1))
                          }
                          className="w-20 px-2.5 py-1.5 border border-zinc-300 rounded-lg text-xs font-mono tabular-nums text-center"
                        />
                        <button
                          type="button"
                          onClick={() => onRemoveFromBasket(entry.product.id)}
                          aria-label={`Remove ${entry.product.name}`}
                          className="p-1.5 text-zinc-400 hover:text-red-600 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-4 border-t border-zinc-200 flex items-center justify-between text-sm">
                <span className="font-medium text-zinc-600">
                  Estimated Subtotal ({basketSummary.itemCount} line{basketSummary.itemCount === 1 ? '' : 's'})
                </span>
                <span className="font-mono text-lg font-bold text-zinc-950 tabular-nums">
                  {formatNaira(basketSummary.estimatedTotalNgn)}
                  {basketSummary.hasUnpricedItems ? ' + Quoted items' : ''}
                </span>
              </div>
            </div>

            {/* Right: Submit as Quotation Request OR Delivery Order */}
            <form
              onSubmit={handleSubmitQuoteOrOrder}
              className="lg:col-span-6 bg-zinc-50 border border-zinc-200 rounded-2xl p-6 space-y-4"
              noValidate
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-200 pb-4">
                <h3 className="font-display text-lg font-bold text-zinc-950">
                  2. Customer &amp; Delivery Details
                </h3>
                <div className="inline-flex p-1 bg-white rounded-lg border border-zinc-200">
                  <button
                    type="button"
                    onClick={() => setQuoteMode('quotation')}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                      quoteMode === 'quotation' ? 'bg-orange-600 text-white' : 'text-zinc-600 hover:text-zinc-950'
                    }`}
                  >
                    Request Quote
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuoteMode('order')}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                      quoteMode === 'order' ? 'bg-zinc-950 text-white' : 'text-zinc-600 hover:text-zinc-950'
                    }`}
                  >
                    Place Delivery Order
                  </button>
                </div>
              </div>

              {qError && (
                <div role="alert" className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-xl text-sm">
                  {qError}
                </div>
              )}

              {qSuccessCode && (
                <div
                  role="status"
                  className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-4 rounded-xl space-y-1.5"
                >
                  <div className="flex items-center gap-2 font-semibold text-sm">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>
                      {quoteMode === 'quotation' ? 'Quotation Request Submitted!' : 'Supply Order & Delivery Scheduled!'}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm">
                    Tracking Code:{' '}
                    <strong className="font-mono bg-white px-2 py-0.5 rounded border border-emerald-300">
                      {qSuccessCode}
                    </strong>
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="q-name" className="block text-xs font-semibold text-zinc-700 mb-1">
                    Full Name / Company *
                  </label>
                  <input
                    id="q-name"
                    type="text"
                    required
                    value={qName}
                    onChange={(e) => setQName(e.target.value)}
                    placeholder="Your name or construction firm"
                    className="w-full px-3.5 py-2 bg-white border border-zinc-300 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="q-phone" className="block text-xs font-semibold text-zinc-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    id="q-phone"
                    type="tel"
                    required
                    value={qPhone}
                    onChange={(e) => setQPhone(e.target.value)}
                    placeholder="+234 803 ..."
                    className="w-full px-3.5 py-2 bg-white border border-zinc-300 rounded-xl text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="q-email" className="block text-xs font-semibold text-zinc-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    id="q-email"
                    type="email"
                    required
                    value={qEmail}
                    onChange={(e) => setQEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full px-3.5 py-2 bg-white border border-zinc-300 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="q-location" className="block text-xs font-semibold text-zinc-700 mb-1">
                    City / State *
                  </label>
                  <input
                    id="q-location"
                    type="text"
                    required
                    value={qLocation}
                    onChange={(e) => setQLocation(e.target.value)}
                    placeholder="e.g. Victoria Island, Lagos"
                    className="w-full px-3.5 py-2 bg-white border border-zinc-300 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="q-address" className="block text-xs font-semibold text-zinc-700 mb-1">
                  Delivery Site Address *
                </label>
                <input
                  id="q-address"
                  type="text"
                  required
                  value={qAddress}
                  onChange={(e) => setQAddress(e.target.value)}
                  placeholder="Exact site address and nearest landmark"
                  className="w-full px-3.5 py-2 bg-white border border-zinc-300 rounded-xl text-sm"
                />
              </div>

              {quoteMode === 'order' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="q-date" className="block text-xs font-semibold text-zinc-700 mb-1">
                      Preferred Delivery Date
                    </label>
                    <input
                      id="q-date"
                      type="date"
                      value={qDate}
                      onChange={(e) => setQDate(e.target.value)}
                      className="w-full px-3.5 py-2 bg-white border border-zinc-300 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="q-payment" className="block text-xs font-semibold text-zinc-700 mb-1">
                      Payment Preference
                    </label>
                    <select
                      id="q-payment"
                      value={qPayment}
                      onChange={(e) => setQPayment(e.target.value as PaymentMethod)}
                      className="w-full px-3.5 py-2 bg-white border border-zinc-300 rounded-xl text-sm"
                    >
                      <option value="pay_on_delivery">Pay on Delivery</option>
                      <option value="bank_transfer">Corporate Bank Transfer</option>
                      <option value="quote_order">Invoice / Quote Settlement</option>
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="q-notes" className="block text-xs font-semibold text-zinc-700 mb-1">
                  Project Specifications / Delivery Instructions
                </label>
                <textarea
                  id="q-notes"
                  rows={2}
                  value={qNotes}
                  onChange={(e) => setQNotes(e.target.value)}
                  placeholder="Add reinforcement lengths, roofing color/gauge, or truck offloading access notes..."
                  className="w-full px-3.5 py-2 bg-white border border-zinc-300 rounded-xl text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={qSubmitting}
                className="w-full py-3.5 px-6 bg-orange-600 hover:bg-orange-500 disabled:bg-orange-400 text-white font-display font-bold text-sm tracking-wide rounded-xl transition-colors"
              >
                {qSubmitting
                  ? 'PROCESSING...'
                  : quoteMode === 'quotation'
                  ? 'SUBMIT QUOTATION REQUEST'
                  : 'CONFIRM ORDER & DELIVERY REQUEST'}
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: ORDER & QUOTATION TRACKING */}
        {activeTab === 'tracking' && (
          <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-6 sm:p-8 space-y-6 max-w-3xl">
            <div className="space-y-1">
              <h3 className="font-display text-xl font-bold text-zinc-950">
                Real-Time Enquiry, Quotation &amp; Order Tracker
              </h3>
              <p className="text-sm text-zinc-600">
                Enter your reference code (format: <span className="font-mono text-zinc-900">AJL-2026-XXXXXX</span>)
                to verify processing and dispatch status.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleLookupCode();
              }}
              className="flex flex-col sm:flex-row gap-3"
            >
              <label htmlFor="tracking-code-input" className="sr-only">
                Tracking Code
              </label>
              <input
                id="tracking-code-input"
                type="text"
                value={trackInput}
                onChange={(e) => setTrackInput(e.target.value)}
                placeholder="Enter tracking code (e.g. AJL-2026-XXXXXX)"
                className="flex-1 px-4 py-3 bg-white border border-zinc-300 rounded-xl text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <button
                type="submit"
                disabled={trackLoading}
                className="px-6 py-3 bg-zinc-950 hover:bg-orange-600 text-white font-semibold text-sm rounded-xl transition-colors whitespace-nowrap"
              >
                {trackLoading ? 'Checking...' : 'Check Status'}
              </button>
            </form>

            {recentTrackingCodes.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600">
                <span>Your recent codes:</span>
                {recentTrackingCodes.map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      setTrackInput(code);
                      void handleLookupCode(code);
                    }}
                    className="px-2.5 py-1 bg-white border border-zinc-300 hover:border-orange-500 rounded-md font-mono font-medium text-zinc-900"
                  >
                    {code}
                  </button>
                ))}
              </div>
            )}

            {trackError && (
              <div role="alert" className="bg-amber-50 border border-amber-200 text-amber-900 px-4 py-3 rounded-xl text-sm">
                {trackError}
              </div>
            )}

            {trackResult && (
              <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-zinc-100">
                  <div>
                    <p className="text-xs font-medium text-zinc-500 uppercase">
                      {trackResult.recordType} Reference
                    </p>
                    <p className="font-mono text-xl font-bold text-zinc-950">{trackResult.trackingCode}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-zinc-500">Current Status</p>
                    <p className="font-display text-base font-bold text-orange-600 uppercase">
                      {trackResult.status}
                    </p>
                  </div>
                </div>

                <div className="text-sm text-zinc-700 space-y-1">
                  <p>
                    <span className="text-zinc-500">Summary:</span>{' '}
                    <strong className="font-medium text-zinc-950">{trackResult.summaryLabel}</strong>
                  </p>
                  <p>
                    <span className="text-zinc-500">Destination:</span> {trackResult.city}
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  {statusSteps(trackResult).map((step, index) => {
                    const steps = statusSteps(trackResult);
                    const activeIdx = steps.indexOf(trackResult.status);
                    const reached = activeIdx >= index || trackResult.status === 'resolved' || trackResult.status === 'delivered';
                    return (
                      <div
                        key={step}
                        className={`p-3 rounded-lg border text-xs font-semibold capitalize ${
                          reached
                            ? 'bg-orange-50 border-orange-500 text-orange-900'
                            : 'bg-zinc-50 border-zinc-200 text-zinc-400'
                        }`}
                      >
                        {index + 1}. {step}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
