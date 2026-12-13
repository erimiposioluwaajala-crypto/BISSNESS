import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Check,
  LogIn,
  LogOut,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import {
  BasketItem,
  EnquiryRecord,
  OrderRecord,
  QuotationRecord,
  UserProfileRecord,
} from '../types';
import {
  customerRespondToQuotation,
  fetchMyCustomerRecords,
  upsertUserProfile,
} from '../services/firestoreService';
import { formatNaira, summarizeBasketItems } from '../utils/validation';

interface BasketDrawerProps {
  open: boolean;
  onClose: () => void;
  basket: BasketItem[];
  onUpdateQty: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onProceedToQuote: () => void;
  user: User | null;
  userProfile: UserProfileRecord | null;
  onProfileUpdated: (profile: UserProfileRecord) => void;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

export const BasketDrawer: React.FC<BasketDrawerProps> = ({
  open,
  onClose,
  basket,
  onUpdateQty,
  onRemoveItem,
  onProceedToQuote,
  user,
  userProfile,
  onProfileUpdated,
  onSignIn,
  onSignOut,
}) => {
  const [drawerTab, setDrawerTab] = useState<'basket' | 'account'>('basket');
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [myEnquiries, setMyEnquiries] = useState<EnquiryRecord[]>([]);
  const [myQuotations, setMyQuotations] = useState<QuotationRecord[]>([]);
  const [myOrders, setMyOrders] = useState<OrderRecord[]>([]);

  const [phoneInput, setPhoneInput] = useState('');
  const [locInput, setLocInput] = useState('');
  const [addrInput, setAddrInput] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  const summary = summarizeBasketItems(basket);

  useEffect(() => {
    if (userProfile) {
      setPhoneInput(userProfile.phone || '');
      setLocInput(userProfile.defaultLocation || '');
      setAddrInput(userProfile.defaultAddress || '');
    }
  }, [userProfile]);

  useEffect(() => {
    if (!open || drawerTab !== 'account' || !user) return;
    let active = true;
    setLoadingRecords(true);
    fetchMyCustomerRecords(user.uid)
      .then((res) => {
        if (!active) return;
        setMyEnquiries(res.enquiries);
        setMyQuotations(res.quotations);
        setMyOrders(res.orders);
      })
      .catch(() => {
        // Handled by error boundary / console
      })
      .finally(() => {
        if (active) setLoadingRecords(false);
      });
    return () => {
      active = false;
    };
  }, [open, drawerTab, user]);

  if (!open) return null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    setProfileSaved(false);
    try {
      const updated = await upsertUserProfile({
        uid: user.uid,
        displayName: user.displayName || 'Customer',
        email: user.email || '',
        phone: phoneInput,
        defaultLocation: locInput,
        defaultAddress: addrInput,
      });
      onProfileUpdated({
        ...updated,
        phone: phoneInput,
        defaultLocation: locInput,
        defaultAddress: addrInput,
      });
      setProfileSaved(true);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleQuoteDecision = async (quote: QuotationRecord, decision: 'accepted' | 'declined') => {
    await customerRespondToQuotation(quote.id, quote.trackingCode, decision);
    setMyQuotations((prev) =>
      prev.map((item) => (item.id === quote.id ? { ...item, status: decision } : item))
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Enquiry Basket and Customer Account"
    >
      <div className="bg-white text-zinc-900 w-full max-w-md h-full flex flex-col shadow-2xl border-l border-zinc-200">
        {/* Drawer Header */}
        <div className="bg-zinc-950 text-white px-5 py-4 flex items-center justify-between border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-orange-500" />
            <h2 className="font-display text-base font-bold">
              {drawerTab === 'basket' ? `Enquiry Basket (${basket.length})` : 'Customer Account'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close basket drawer"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Switch Tabs */}
        <div className="grid grid-cols-2 border-b border-zinc-200 bg-zinc-50 p-1.5 gap-1.5">
          <button
            type="button"
            onClick={() => setDrawerTab('basket')}
            className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors ${
              drawerTab === 'basket' ? 'bg-zinc-950 text-white' : 'text-zinc-700 hover:text-zinc-950'
            }`}
          >
            Enquiry Basket ({basket.length})
          </button>
          <button
            type="button"
            onClick={() => setDrawerTab('account')}
            className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors ${
              drawerTab === 'account' ? 'bg-zinc-950 text-white' : 'text-zinc-700 hover:text-zinc-950'
            }`}
          >
            {user ? 'My Account & Quotes' : 'Customer Sign In'}
          </button>
        </div>

        {/* Tab 1: Basket */}
        {drawerTab === 'basket' && (
          <>
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {basket.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <ShoppingBag className="w-10 h-10 text-zinc-300 mx-auto" />
                  <p className="font-display font-bold text-zinc-900">Your Enquiry Basket is Empty</p>
                  <p className="text-xs text-zinc-500 max-w-xs mx-auto">
                    Browse our 14 building material categories and click &ldquo;Add to Enquiry&rdquo; to build a
                    quotation or delivery order.
                  </p>
                </div>
              ) : (
                basket.map((entry) => (
                  <div
                    key={entry.product.id}
                    className="border border-zinc-200 rounded-xl p-3.5 flex gap-3 items-center bg-zinc-50"
                  >
                    <img
                      src={entry.product.imageUrl}
                      alt={entry.product.name}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-lg object-cover bg-zinc-200 shrink-0"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-sm font-semibold text-zinc-950 truncate">{entry.product.name}</p>
                      <p className="text-xs text-zinc-500 font-mono tabular-nums">
                        {entry.product.priceOnRequest
                          ? 'Request Price'
                          : `${formatNaira(entry.product.priceNgn)} / ${entry.product.unit}`}
                      </p>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(entry.product.id, Math.max(1, entry.quantity - 1))}
                          aria-label={`Decrease quantity for ${entry.product.name}`}
                          className="w-7 h-7 rounded-md border border-zinc-300 bg-white flex items-center justify-center hover:bg-zinc-100"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-mono font-semibold w-8 text-center tabular-nums">
                          {entry.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(entry.product.id, entry.quantity + 1)}
                          aria-label={`Increase quantity for ${entry.product.name}`}
                          className="w-7 h-7 rounded-md border border-zinc-300 bg-white flex items-center justify-center hover:bg-zinc-100"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(entry.product.id)}
                      aria-label={`Remove ${entry.product.name} from basket`}
                      className="p-2 text-zinc-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {basket.length > 0 && (
              <div className="border-t border-zinc-200 p-5 bg-zinc-50 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-zinc-600 font-medium">Estimated Material Value</span>
                  <span className="font-mono text-base font-bold text-zinc-950 tabular-nums">
                    {formatNaira(summary.estimatedTotalNgn)}
                    {summary.hasUnpricedItems ? ' +' : ''}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onProceedToQuote}
                  className="w-full py-3 px-4 bg-orange-600 hover:bg-orange-500 text-white font-display font-bold text-sm rounded-xl transition-colors"
                >
                  Request Quote or Schedule Delivery
                </button>
              </div>
            )}
          </>
        )}

        {/* Tab 2: Customer Account */}
        {drawerTab === 'account' && (
          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            {!user ? (
              <div className="py-12 text-center space-y-4">
                <UserCheck className="w-10 h-10 text-orange-600 mx-auto" />
                <div className="space-y-1">
                  <h3 className="font-display text-lg font-bold text-zinc-950">
                    Sign In to Your Customer Account
                  </h3>
                  <p className="text-xs text-zinc-600 max-w-xs mx-auto leading-relaxed">
                    Save your delivery site addresses, review official quotations from AJALA BUILDING MATERIALS, and
                    track active orders in one place.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void onSignIn()}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-zinc-950 hover:bg-orange-600 text-white text-sm font-semibold rounded-xl transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Continue with Google</span>
                </button>
              </div>
            ) : (
              <>
                <div className="bg-zinc-950 text-white rounded-xl p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">{user.displayName || 'Customer'}</p>
                    <p className="text-xs text-zinc-400 truncate">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void onSignOut()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-xs font-medium shrink-0"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>

                {/* Saved Delivery Profile */}
                <form onSubmit={handleSaveProfile} className="space-y-3 bg-zinc-50 border border-zinc-200 rounded-xl p-4">
                  <h3 className="font-display text-sm font-bold text-zinc-950">Default Delivery Details</h3>
                  <input
                    type="tel"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="Phone number (+234 ...)"
                    className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-mono"
                  />
                  <input
                    type="text"
                    value={locInput}
                    onChange={(e) => setLocInput(e.target.value)}
                    placeholder="Default City / State"
                    className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs"
                  />
                  <input
                    type="text"
                    value={addrInput}
                    onChange={(e) => setAddrInput(e.target.value)}
                    placeholder="Default site delivery address"
                    className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="px-4 py-2 bg-zinc-950 hover:bg-orange-600 text-white text-xs font-semibold rounded-lg transition-colors"
                    >
                      {savingProfile ? 'Saving...' : 'Save Defaults'}
                    </button>
                    {profileSaved && (
                      <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium">
                        <Check className="w-3.5 h-3.5" /> Saved
                      </span>
                    )}
                  </div>
                </form>

                {/* Customer Quotes, Orders & Enquiries */}
                <div className="space-y-4">
                  <h3 className="font-display text-sm font-bold text-zinc-950">
                    My Quotations, Orders &amp; Enquiries
                  </h3>
                  {loadingRecords ? (
                    <p className="text-xs text-zinc-500">Loading your records...</p>
                  ) : myQuotations.length === 0 && myOrders.length === 0 && myEnquiries.length === 0 ? (
                    <p className="text-xs text-zinc-500">
                      No submissions linked to this account yet. Submit a quote or enquiry while signed in to view
                      responses here.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {myQuotations.map((q) => (
                        <div key={q.id} className="border border-zinc-200 rounded-xl p-3.5 space-y-2 text-xs">
                          <div className="flex items-center justify-between font-mono">
                            <span className="font-bold text-zinc-950">{q.trackingCode}</span>
                            <span className="uppercase font-semibold text-orange-600">{q.status}</span>
                          </div>
                          <p className="text-zinc-600 line-clamp-2">{q.itemsSummary}</p>
                          {q.quotedTotalNgn > 0 && (
                            <p className="font-mono font-bold text-zinc-950">
                              Official Quote: {formatNaira(q.quotedTotalNgn)}
                            </p>
                          )}
                          {q.adminResponse && (
                            <p className="bg-zinc-50 p-2 rounded border border-zinc-200 text-zinc-700">
                              Admin Note: {q.adminResponse}
                            </p>
                          )}
                          {q.status === 'quoted' && (
                            <div className="flex gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => void handleQuoteDecision(q, 'accepted')}
                                className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg"
                              >
                                Accept Quote
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleQuoteDecision(q, 'declined')}
                                className="flex-1 py-1.5 bg-zinc-200 hover:bg-zinc-300 text-zinc-800 font-semibold rounded-lg"
                              >
                                Decline
                              </button>
                            </div>
                          )}
                        </div>
                      ))}

                      {myOrders.map((o) => (
                        <div key={o.id} className="border border-zinc-200 rounded-xl p-3.5 space-y-1 text-xs">
                          <div className="flex items-center justify-between font-mono">
                            <span className="font-bold text-zinc-950">{o.trackingCode}</span>
                            <span className="uppercase font-semibold text-orange-600">{o.status}</span>
                          </div>
                          <p className="text-zinc-600">{o.itemsSummary}</p>
                          <p className="font-mono font-semibold text-zinc-900">{formatNaira(o.totalAmountNgn)}</p>
                        </div>
                      ))}

                      {myEnquiries.map((e) => (
                        <div key={e.id} className="border border-zinc-200 rounded-xl p-3.5 space-y-1 text-xs">
                          <div className="flex items-center justify-between font-mono">
                            <span className="font-bold text-zinc-950">{e.trackingCode}</span>
                            <span className="uppercase font-semibold text-orange-600">{e.status}</span>
                          </div>
                          <p className="text-zinc-700 font-medium">
                            {e.productRequired} ({e.quantityRequired})
                          </p>
                          {e.adminNotes && <p className="text-zinc-600">Response: {e.adminNotes}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
