import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  BarChart3,
  ClipboardList,
  Edit3,
  FileSpreadsheet,
  Globe,
  Lock,
  LogIn,
  Package,
  Plus,
  RefreshCw,
  ShieldAlert,
  Trash2,
  Truck,
  Upload,
  Users,
} from 'lucide-react';
import {
  CATEGORY_IMAGE_MAP,
  IMG_CEMENT_STEEL,
  IMG_FINISHING_TOOLS,
  IMG_PLUMBING_ELECTRICAL,
  IMG_ROOFING_MASONRY,
  SEED_PRODUCTS,
} from '../data/seedCatalog';
import {
  EnquiryRecord,
  EnquiryStatus,
  OrderRecord,
  OrderStatus,
  PRODUCT_CATEGORIES,
  Product,
  ProductCategory,
  QuotationRecord,
  QuotationStatus,
  SiteContentRecord,
  UserProfileRecord,
} from '../types';
import {
  adminRespondToQuotation,
  adminUpdateEnquiry,
  adminUpdateOrderStatus,
  deleteProductFromFirestore,
  fetchAllAdminData,
  saveProductToFirestore,
  saveSiteContentToFirestore,
  seedCatalogBatchToFirestore,
  uploadProductImageFile,
} from '../services/firestoreService';
import { formatNaira, generateSafeId, validateProductInput } from '../utils/validation';

type AdminTab = 'overview' | 'products' | 'enquiries' | 'quotations' | 'orders' | 'customers' | 'content';

interface AdminDashboardProps {
  user: User | null;
  isAdmin: boolean;
  onSignIn: () => Promise<void>;
  products: Product[];
  onRefreshCatalog: () => Promise<void>;
  siteContent: SiteContentRecord;
  onSiteContentUpdated: (content: SiteContentRecord) => void;
  onExitAdmin: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  user,
  isAdmin,
  onSignIn,
  products,
  onRefreshCatalog,
  siteContent,
  onSiteContentUpdated,
  onExitAdmin,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [quotations, setQuotations] = useState<QuotationRecord[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [customers, setCustomers] = useState<UserProfileRecord[]>([]);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Product Form Modal/Panel State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [prodSku, setProdSku] = useState('');
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState<ProductCategory>('Cement');
  const [prodDesc, setProdDesc] = useState('');
  const [prodUnit, setProdUnit] = useState('50kg Bag');
  const [prodPrice, setProdPrice] = useState('0');
  const [prodPriceOnRequest, setProdPriceOnRequest] = useState(false);
  const [prodImageUrl, setProdImageUrl] = useState(IMG_CEMENT_STEEL);
  const [prodInStock, setProdInStock] = useState(true);
  const [prodFeatured, setProdFeatured] = useState(false);
  const [prodSaving, setProdSaving] = useState(false);
  const [prodUploading, setProdUploading] = useState(false);
  const [prodError, setProdError] = useState<string | null>(null);

  // Quote Response inline editor state
  const [quoteEdits, setQuoteEdits] = useState<
    Record<string, { quotedTotal: string; response: string; status: QuotationStatus }>
  >({});

  // Enquiry Notes inline editor state
  const [enquiryEdits, setEnquiryEdits] = useState<
    Record<string, { status: EnquiryStatus; notes: string }>
  >({});

  // Order Status inline editor state
  const [orderEdits, setOrderEdits] = useState<
    Record<string, { status: OrderStatus; notes: string }>
  >({});

  // Website CMS form state
  const [cmsDraft, setCmsDraft] = useState<SiteContentRecord>(siteContent);
  const [cmsSaving, setCmsSaving] = useState(false);

  useEffect(() => {
    setCmsDraft(siteContent);
  }, [siteContent]);

  const loadAdminRecords = async () => {
    if (!user || !isAdmin) return;
    setLoading(true);
    try {
      const data = await fetchAllAdminData();
      setEnquiries(data.enquiries);
      setQuotations(data.quotations);
      setOrders(data.orders);
      setCustomers(data.users);

      const qMap: Record<string, { quotedTotal: string; response: string; status: QuotationStatus }> = {};
      data.quotations.forEach((q) => {
        qMap[q.id] = {
          quotedTotal: String(q.quotedTotalNgn || q.estimatedTotalNgn || 0),
          response: q.adminResponse || '',
          status: q.status,
        };
      });
      setQuoteEdits(qMap);

      const eMap: Record<string, { status: EnquiryStatus; notes: string }> = {};
      data.enquiries.forEach((e) => {
        eMap[e.id] = { status: e.status, notes: e.adminNotes || '' };
      });
      setEnquiryEdits(eMap);

      const oMap: Record<string, { status: OrderStatus; notes: string }> = {};
      data.orders.forEach((o) => {
        oMap[o.id] = { status: o.status, notes: o.deliveryNotes || '' };
      });
      setOrderEdits(oMap);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && isAdmin) {
      void loadAdminRecords();
    }
  }, [user, isAdmin]);

  // Security Gate: Require authorized Admin authentication
  if (!user) {
    return (
      <div className="min-h-[75vh] bg-zinc-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-zinc-200 rounded-2xl p-8 text-center space-y-5 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-zinc-950 text-orange-500 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-extrabold text-zinc-950">
              Administrator Dashboard
            </h1>
            <p className="text-sm text-zinc-600">
              Sign in with an authorized administrator Google account to manage products, customer enquiries,
              quotations, orders, and site content.
            </p>
          </div>
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => void onSignIn()}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-orange-600 hover:bg-orange-500 text-white font-semibold text-sm rounded-xl transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>Admin Sign In with Google</span>
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="w-full py-2.5 px-4 border border-zinc-300 text-zinc-700 hover:text-zinc-950 text-xs font-semibold rounded-xl transition-colors"
            >
              Return to Storefront
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-[75vh] bg-zinc-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-red-200 rounded-2xl p-8 text-center space-y-4">
          <ShieldAlert className="w-10 h-10 text-red-600 mx-auto" />
          <h1 className="font-display text-xl font-bold text-zinc-950">Access Restricted</h1>
          <p className="text-sm text-zinc-600">
            Signed in as <span className="font-mono text-zinc-900">{user.email}</span>. Only authorized AJALA
            BUILDING MATERIALS administrators can access this management console.
          </p>
          <button
            type="button"
            onClick={onExitAdmin}
            className="px-5 py-2.5 bg-zinc-950 text-white text-xs font-semibold rounded-xl hover:bg-zinc-800"
          >
            Return to Public Website
          </button>
        </div>
      </div>
    );
  }

  const resetProductForm = () => {
    setEditingId(null);
    setProdSku('');
    setProdName('');
    setProdCategory('Cement');
    setProdDesc('');
    setProdUnit('50kg Bag');
    setProdPrice('0');
    setProdPriceOnRequest(false);
    setProdImageUrl(IMG_CEMENT_STEEL);
    setProdInStock(true);
    setProdFeatured(false);
    setProdError(null);
  };

  const startEditProduct = (p: Product) => {
    setEditingId(p.id);
    setProdSku(p.sku);
    setProdName(p.name);
    setProdCategory(p.category);
    setProdDesc(p.description);
    setProdUnit(p.unit);
    setProdPrice(String(p.priceNgn));
    setProdPriceOnRequest(p.priceOnRequest);
    setProdImageUrl(p.imageUrl);
    setProdInStock(p.inStock);
    setProdFeatured(p.featured);
    setProdError(null);
    setActiveTab('products');
  };

  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProdUploading(true);
    setProdError(null);
    try {
      const targetId = editingId || generateSafeId('prod');
      const url = await uploadProductImageFile(file, targetId);
      setProdImageUrl(url);
      setStatusBanner('Product image uploaded to Cloud Storage.');
    } catch {
      setProdError('Cloud Storage upload failed. You can paste an image URL or choose a studio asset below.');
    } finally {
      setProdUploading(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setProdError(null);
    const parsedPrice = Number(prodPrice) || 0;
    const validationErr = validateProductInput({
      sku: prodSku,
      name: prodName,
      category: prodCategory,
      description: prodDesc,
      unit: prodUnit,
      priceNgn: parsedPrice,
      priceOnRequest: prodPriceOnRequest,
      imageUrl: prodImageUrl,
    });

    if (validationErr) {
      setProdError(validationErr);
      return;
    }

    setProdSaving(true);
    try {
      const targetProduct = products.find((p) => p.id === editingId);
      const isNew = !editingId || Boolean(targetProduct?.isSeedOnly);
      const id = editingId || generateSafeId('prod');
      await saveProductToFirestore(
        {
          id,
          sku: prodSku,
          name: prodName,
          category: prodCategory,
          description: prodDesc,
          unit: prodUnit,
          priceNgn: parsedPrice,
          priceOnRequest: prodPriceOnRequest,
          imageUrl: prodImageUrl,
          inStock: prodInStock,
          featured: prodFeatured,
        },
        isNew
      );
      await onRefreshCatalog();
      resetProductForm();
      setStatusBanner(isNew ? 'Product added to Firestore catalog.' : 'Product updated successfully.');
    } finally {
      setProdSaving(false);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    if (product.isSeedOnly) {
      setStatusBanner('Starter preview products appear until you sync or create custom Firestore records.');
      return;
    }
    await deleteProductFromFirestore(product.id);
    await onRefreshCatalog();
    setStatusBanner(`Deleted "${product.name}".`);
  };

  const handleSyncStarterCatalog = async () => {
    setLoading(true);
    try {
      const count = await seedCatalogBatchToFirestore(SEED_PRODUCTS);
      await onRefreshCatalog();
      setStatusBanner(`Synced ${count} core building material products into Firestore.`);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCms = async (e: React.FormEvent) => {
    e.preventDefault();
    setCmsSaving(true);
    try {
      await saveSiteContentToFirestore(cmsDraft);
      onSiteContentUpdated(cmsDraft);
      setStatusBanner('Website content and contact details published.');
    } finally {
      setCmsSaving(false);
    }
  };

  const totalOrderVolume = orders.reduce((acc, o) => acc + (o.totalAmountNgn || 0), 0);
  const totalQuotedVolume = quotations.reduce(
    (acc, q) => acc + (q.quotedTotalNgn || q.estimatedTotalNgn || 0),
    0
  );

  const sidebarTabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Business Statistics', icon: BarChart3 },
    { id: 'products', label: 'Products & Prices', icon: Package },
    { id: 'enquiries', label: 'Customer Enquiries', icon: ClipboardList },
    { id: 'quotations', label: 'Quotation Requests', icon: FileSpreadsheet },
    { id: 'orders', label: 'Orders & Delivery', icon: Truck },
    { id: 'customers', label: 'Customers Directory', icon: Users },
    { id: 'content', label: 'Website Content', icon: Globe },
  ];

  return (
    <div className="min-h-[85vh] bg-zinc-50 flex flex-col lg:flex-row">
      {/* Admin Sidebar */}
      <aside className="w-full lg:w-64 bg-zinc-950 text-white border-b lg:border-b-0 lg:border-r border-zinc-800 p-4 space-y-4 shrink-0">
        <div className="px-2 py-2 border-b border-zinc-800">
          <p className="text-[11px] font-mono text-orange-500 uppercase">Owner Console</p>
          <p className="font-display font-bold text-sm truncate">{siteContent.ownerName}</p>
          <p className="text-[11px] text-zinc-400 truncate">{user.email}</p>
        </div>

        <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0" aria-label="Admin sections">
          {sidebarTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-orange-600 text-white'
                    : 'text-zinc-300 hover:bg-zinc-900 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="pt-2 border-t border-zinc-800 hidden lg:block">
          <button
            type="button"
            onClick={onExitAdmin}
            className="w-full py-2 px-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-medium rounded-lg transition-colors"
          >
            View Live Storefront
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-8 space-y-6 overflow-x-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-zinc-950">
              {sidebarTabs.find((t) => t.id === activeTab)?.label}
            </h1>
            <p className="text-xs text-zinc-500">
              AJALA BUILDING MATERIALS · Real-Time Firestore Management
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadAdminRecords()}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-zinc-300 hover:border-zinc-400 text-zinc-800 text-xs font-semibold rounded-xl"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Data</span>
          </button>
        </div>

        {statusBanner && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-3 rounded-xl text-xs sm:text-sm flex items-center justify-between gap-3">
            <span>{statusBanner}</span>
            <button type="button" onClick={() => setStatusBanner(null)} className="underline text-xs">
              Dismiss
            </button>
          </div>
        )}

        {/* OVERVIEW KPIs */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-1">
                <p className="text-xs text-zinc-500 font-medium">Catalog Products</p>
                <p className="font-mono text-2xl font-bold text-zinc-950 tabular-nums">{products.length}</p>
                <p className="text-[11px] text-zinc-500">Across 14 building categories</p>
              </div>
              <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-1">
                <p className="text-xs text-zinc-500 font-medium">Customer Enquiries</p>
                <p className="font-mono text-2xl font-bold text-zinc-950 tabular-nums">{enquiries.length}</p>
                <p className="text-[11px] text-orange-600 font-medium">
                  {enquiries.filter((e) => e.status === 'pending').length} pending review
                </p>
              </div>
              <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-1">
                <p className="text-xs text-zinc-500 font-medium">Quotation Requests</p>
                <p className="font-mono text-2xl font-bold text-zinc-950 tabular-nums">{quotations.length}</p>
                <p className="text-[11px] text-zinc-500 font-mono tabular-nums">
                  Est/Quoted: {formatNaira(totalQuotedVolume)}
                </p>
              </div>
              <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-1">
                <p className="text-xs text-zinc-500 font-medium">Supply Orders</p>
                <p className="font-mono text-2xl font-bold text-zinc-950 tabular-nums">{orders.length}</p>
                <p className="text-[11px] text-emerald-700 font-mono tabular-nums">
                  Order Volume: {formatNaira(totalOrderVolume)}
                </p>
              </div>
            </div>

            <div className="bg-white border border-zinc-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-display text-base font-bold text-zinc-950">
                  Initialize Cloud Product Catalog
                </h2>
                <p className="text-xs text-zinc-600 max-w-xl">
                  Publish 10 core building materials from the starter catalog into your live Firestore database so you
                  can edit their prices and stock anytime.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleSyncStarterCatalog()}
                className="px-4 py-2.5 bg-zinc-950 hover:bg-orange-600 text-white text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                Sync Starter Catalog to Firestore
              </button>
            </div>
          </div>
        )}

        {/* PRODUCTS MANAGER */}
        {activeTab === 'products' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSaveProduct}
              className="xl:col-span-5 bg-white border border-zinc-200 rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                <h2 className="font-display text-lg font-bold text-zinc-950">
                  {editingId ? 'Edit Product' : 'Add New Building Material'}
                </h2>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetProductForm}
                    className="text-xs text-orange-600 font-semibold hover:underline"
                  >
                    + New Product
                  </button>
                )}
              </div>

              {prodError && (
                <div className="bg-red-50 border border-red-200 text-red-800 px-3 py-2 rounded-lg text-xs">
                  {prodError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="prod-sku" className="block text-xs font-semibold text-zinc-700 mb-1">
                    SKU *
                  </label>
                  <input
                    id="prod-sku"
                    type="text"
                    value={prodSku}
                    onChange={(e) => setProdSku(e.target.value)}
                    placeholder="AJL-CEM-010"
                    className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-xs font-mono"
                  />
                </div>
                <div>
                  <label htmlFor="prod-category" className="block text-xs font-semibold text-zinc-700 mb-1">
                    Category *
                  </label>
                  <select
                    id="prod-category"
                    value={prodCategory}
                    onChange={(e) => {
                      const cat = e.target.value as ProductCategory;
                      setProdCategory(cat);
                      if (!editingId) setProdImageUrl(CATEGORY_IMAGE_MAP[cat] || IMG_CEMENT_STEEL);
                    }}
                    className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-xs"
                  >
                    {PRODUCT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="prod-name" className="block text-xs font-semibold text-zinc-700 mb-1">
                  Product Name *
                </label>
                <input
                  id="prod-name"
                  type="text"
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="e.g. Dangote 3X Cement 50kg"
                  className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label htmlFor="prod-desc" className="block text-xs font-semibold text-zinc-700 mb-1">
                  Description *
                </label>
                <textarea
                  id="prod-desc"
                  rows={2}
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  placeholder="Structural specifications, grade, or dimensions..."
                  className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="prod-unit" className="block text-xs font-semibold text-zinc-700 mb-1">
                    Unit *
                  </label>
                  <input
                    id="prod-unit"
                    type="text"
                    value={prodUnit}
                    onChange={(e) => setProdUnit(e.target.value)}
                    placeholder="50kg Bag / Ton / Sheet"
                    className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="prod-price" className="block text-xs font-semibold text-zinc-700 mb-1">
                    Price (₦ NGN)
                  </label>
                  <input
                    id="prod-price"
                    type="number"
                    min={0}
                    disabled={prodPriceOnRequest}
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-xs font-mono disabled:bg-zinc-100"
                  />
                </div>
              </div>

              {/* Image URL + Cloud Storage File Upload */}
              <div className="space-y-2">
                <label htmlFor="prod-image" className="block text-xs font-semibold text-zinc-700">
                  Product Picture (Upload or URL) *
                </label>
                <input
                  id="prod-image"
                  type="text"
                  value={prodImageUrl}
                  onChange={(e) => setProdImageUrl(e.target.value)}
                  className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-xs font-mono"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-semibold rounded-lg cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{prodUploading ? 'Uploading...' : 'Upload Picture'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileUpload}
                      className="sr-only"
                    />
                  </label>
                  {[
                    { label: 'Cement', url: IMG_CEMENT_STEEL },
                    { label: 'Roofing', url: IMG_ROOFING_MASONRY },
                    { label: 'Plumbing', url: IMG_PLUMBING_ELECTRICAL },
                    { label: 'Finishing', url: IMG_FINISHING_TOOLS },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setProdImageUrl(preset.url)}
                      className="px-2 py-1 text-[11px] bg-zinc-50 border border-zinc-200 rounded hover:border-orange-500"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-1 text-xs">
                <label className="inline-flex items-center gap-2 font-medium">
                  <input
                    type="checkbox"
                    checked={prodPriceOnRequest}
                    onChange={(e) => setProdPriceOnRequest(e.target.checked)}
                  />
                  Request Price Only
                </label>
                <label className="inline-flex items-center gap-2 font-medium">
                  <input
                    type="checkbox"
                    checked={prodInStock}
                    onChange={(e) => setProdInStock(e.target.checked)}
                  />
                  In Stock
                </label>
                <label className="inline-flex items-center gap-2 font-medium">
                  <input
                    type="checkbox"
                    checked={prodFeatured}
                    onChange={(e) => setProdFeatured(e.target.checked)}
                  />
                  Featured
                </label>
              </div>

              <button
                type="submit"
                disabled={prodSaving}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-orange-600 hover:bg-orange-500 text-white font-semibold text-sm rounded-xl"
              >
                <Plus className="w-4 h-4" />
                <span>{prodSaving ? 'Saving...' : editingId ? 'Update Product' : 'Publish Product'}</span>
              </button>
            </form>

            {/* Product List Table */}
            <div className="xl:col-span-7 bg-white border border-zinc-200 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-zinc-950 text-white">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Material</th>
                      <th className="px-4 py-3 font-semibold">Category</th>
                      <th className="px-4 py-3 font-semibold text-right">Price</th>
                      <th className="px-4 py-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {products.map((p) => (
                      <tr key={p.id} className="hover:bg-zinc-50">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={p.imageUrl}
                              alt={p.name}
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 rounded-lg object-cover bg-zinc-100 shrink-0"
                            />
                            <div>
                              <p className="font-semibold text-zinc-950">{p.name}</p>
                              <p className="font-mono text-[11px] text-zinc-500">
                                {p.sku} · {p.isSeedOnly ? 'Starter Preview' : 'Saved in Cloud'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-zinc-600">{p.category}</td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold">
                          {p.priceOnRequest ? 'Request Price' : formatNaira(p.priceNgn)}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap space-x-1">
                          <button
                            type="button"
                            onClick={() => startEditProduct(p)}
                            aria-label={`Edit ${p.name}`}
                            className="p-1.5 text-zinc-600 hover:text-orange-600 rounded"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          {!p.isSeedOnly && (
                            <button
                              type="button"
                              onClick={() => void handleDeleteProduct(p)}
                              aria-label={`Delete ${p.name}`}
                              className="p-1.5 text-zinc-600 hover:text-red-600 rounded"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* CUSTOMER ENQUIRIES */}
        {activeTab === 'enquiries' && (
          <div className="space-y-4">
            {enquiries.length === 0 ? (
              <div className="bg-white border border-zinc-200 rounded-2xl p-10 text-center text-sm text-zinc-500">
                No customer enquiries submitted yet.
              </div>
            ) : (
              enquiries.map((enq) => {
                const edit = enquiryEdits[enq.id] || { status: enq.status, notes: enq.adminNotes || '' };
                return (
                  <div key={enq.id} className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-100 pb-3">
                      <div>
                        <p className="font-mono text-xs font-bold text-orange-600">{enq.trackingCode}</p>
                        <h3 className="font-display text-base font-bold text-zinc-950">
                          {enq.fullName} · <span className="font-mono text-sm">{enq.phone}</span>
                        </h3>
                        <p className="text-xs text-zinc-500">
                          {enq.email} · {enq.location}
                        </p>
                      </div>
                      <div className="text-right text-xs">
                        <p className="font-semibold text-zinc-950">{enq.productRequired}</p>
                        <p className="text-zinc-600">Qty: {enq.quantityRequired}</p>
                      </div>
                    </div>

                    <div className="text-xs text-zinc-700 space-y-1">
                      <p>
                        <strong>Delivery Address:</strong> {enq.deliveryAddress}
                      </p>
                      {enq.message && (
                        <p>
                          <strong>Message:</strong> {enq.message}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 pt-2">
                      <select
                        aria-label={`Status for ${enq.trackingCode}`}
                        value={edit.status}
                        onChange={(e) =>
                          setEnquiryEdits((prev) => ({
                            ...prev,
                            [enq.id]: { ...edit, status: e.target.value as EnquiryStatus },
                          }))
                        }
                        className="px-3 py-2 border border-zinc-300 rounded-lg text-xs font-semibold"
                      >
                        <option value="pending">Pending</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="quoted">Quoted</option>
                        <option value="resolved">Resolved</option>
                      </select>
                      <input
                        type="text"
                        value={edit.notes}
                        onChange={(e) =>
                          setEnquiryEdits((prev) => ({
                            ...prev,
                            [enq.id]: { ...edit, notes: e.target.value },
                          }))
                        }
                        placeholder="Internal notes or response summary..."
                        className="flex-1 px-3 py-2 border border-zinc-300 rounded-lg text-xs"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          await adminUpdateEnquiry(enq.id, enq.trackingCode, edit.status, edit.notes);
                          setStatusBanner(`Updated enquiry ${enq.trackingCode} to ${edit.status}.`);
                          void loadAdminRecords();
                        }}
                        className="px-4 py-2 bg-zinc-950 hover:bg-orange-600 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
                      >
                        Save Status
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* QUOTATION REQUESTS */}
        {activeTab === 'quotations' && (
          <div className="space-y-4">
            {quotations.length === 0 ? (
              <div className="bg-white border border-zinc-200 rounded-2xl p-10 text-center text-sm text-zinc-500">
                No multi-item quotation requests submitted yet.
              </div>
            ) : (
              quotations.map((q) => {
                const edit = quoteEdits[q.id] || {
                  quotedTotal: String(q.quotedTotalNgn || q.estimatedTotalNgn || 0),
                  response: q.adminResponse || '',
                  status: q.status,
                };
                return (
                  <div key={q.id} className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-100 pb-3">
                      <div>
                        <p className="font-mono text-xs font-bold text-orange-600">{q.trackingCode}</p>
                        <h3 className="font-display text-base font-bold text-zinc-950">
                          {q.customerName} · <span className="font-mono text-sm">{q.phone}</span>
                        </h3>
                        <p className="text-xs text-zinc-500">
                          {q.email} · {q.deliveryAddress} ({q.location})
                        </p>
                      </div>
                      <div className="text-right text-xs font-mono tabular-nums">
                        <p className="text-zinc-500">Catalog Est: {formatNaira(q.estimatedTotalNgn)}</p>
                        <p className="font-bold text-zinc-950 text-sm">
                          Quoted: {formatNaira(q.quotedTotalNgn)}
                        </p>
                      </div>
                    </div>

                    <div className="text-xs text-zinc-700 bg-zinc-50 p-3 rounded-lg border border-zinc-200">
                      <strong>Requested Materials ({q.itemCount} lines):</strong> {q.itemsSummary}
                      {q.notes && <p className="mt-1 text-zinc-600">Notes: {q.notes}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                          Final Quoted Total (₦)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={edit.quotedTotal}
                          onChange={(e) =>
                            setQuoteEdits((prev) => ({
                              ...prev,
                              [q.id]: { ...edit, quotedTotal: e.target.value },
                            }))
                          }
                          className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-xs font-mono"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-semibold text-zinc-600 mb-1">Status</label>
                        <select
                          value={edit.status}
                          onChange={(e) =>
                            setQuoteEdits((prev) => ({
                              ...prev,
                              [q.id]: { ...edit, status: e.target.value as QuotationStatus },
                            }))
                          }
                          className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-xs font-semibold"
                        >
                          <option value="pending">Pending</option>
                          <option value="quoted">Quoted (Send Offer)</option>
                          <option value="accepted">Accepted</option>
                          <option value="declined">Declined</option>
                        </select>
                      </div>
                      <div className="sm:col-span-4">
                        <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                          Admin Quote Response
                        </label>
                        <input
                          type="text"
                          value={edit.response}
                          onChange={(e) =>
                            setQuoteEdits((prev) => ({
                              ...prev,
                              [q.id]: { ...edit, response: e.target.value },
                            }))
                          }
                          placeholder="Includes haulage & discount..."
                          className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-xs"
                        />
                      </div>
                      <div className="sm:col-span-2 pt-4">
                        <button
                          type="button"
                          onClick={async () => {
                            await adminRespondToQuotation(
                              q.id,
                              q.trackingCode,
                              Number(edit.quotedTotal) || 0,
                              edit.response,
                              edit.status
                            );
                            setStatusBanner(`Quotation ${q.trackingCode} updated.`);
                            void loadAdminRecords();
                          }}
                          className="w-full py-2 px-3 bg-orange-600 hover:bg-orange-500 text-white text-xs font-semibold rounded-lg"
                        >
                          Send Quote
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* ORDERS & DELIVERY */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="bg-white border border-zinc-200 rounded-2xl p-10 text-center text-sm text-zinc-500">
                No orders placed yet.
              </div>
            ) : (
              orders.map((ord) => {
                const edit = orderEdits[ord.id] || { status: ord.status, notes: ord.deliveryNotes || '' };
                return (
                  <div key={ord.id} className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-100 pb-3">
                      <div>
                        <p className="font-mono text-xs font-bold text-orange-600">{ord.trackingCode}</p>
                        <h3 className="font-display text-base font-bold text-zinc-950">
                          {ord.customerName} · <span className="font-mono text-sm">{ord.phone}</span>
                        </h3>
                        <p className="text-xs text-zinc-500">
                          {ord.deliveryAddress} ({ord.city}) · Date: {ord.preferredDate}
                        </p>
                      </div>
                      <div className="text-right font-mono tabular-nums">
                        <p className="text-xs text-zinc-500 uppercase">{ord.paymentMethod.replace(/_/g, ' ')}</p>
                        <p className="font-bold text-zinc-950 text-base">{formatNaira(ord.totalAmountNgn)}</p>
                      </div>
                    </div>

                    <p className="text-xs text-zinc-700">
                      <strong>Items:</strong> {ord.itemsSummary}
                    </p>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <select
                        aria-label={`Dispatch status for ${ord.trackingCode}`}
                        value={edit.status}
                        onChange={(e) =>
                          setOrderEdits((prev) => ({
                            ...prev,
                            [ord.id]: { ...edit, status: e.target.value as OrderStatus },
                          }))
                        }
                        className="px-3 py-2 border border-zinc-300 rounded-lg text-xs font-semibold"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="dispatched">Dispatched</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      <input
                        type="text"
                        value={edit.notes}
                        onChange={(e) =>
                          setOrderEdits((prev) => ({
                            ...prev,
                            [ord.id]: { ...edit, notes: e.target.value },
                          }))
                        }
                        placeholder="Driver / truck waybill notes..."
                        className="flex-1 px-3 py-2 border border-zinc-300 rounded-lg text-xs"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          await adminUpdateOrderStatus(ord.id, ord.trackingCode, edit.status, edit.notes);
                          setStatusBanner(`Order ${ord.trackingCode} updated to ${edit.status}.`);
                          void loadAdminRecords();
                        }}
                        className="px-4 py-2 bg-zinc-950 hover:bg-orange-600 text-white text-xs font-semibold rounded-lg"
                      >
                        Update Order
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* CUSTOMERS DIRECTORY */}
        {activeTab === 'customers' && (
          <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden">
            {customers.length === 0 ? (
              <div className="p-10 text-center text-sm text-zinc-500">
                No registered customer accounts yet. Customers appear here once they sign in.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-zinc-950 text-white">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Customer</th>
                      <th className="px-4 py-3 font-semibold">Email</th>
                      <th className="px-4 py-3 font-semibold">Phone</th>
                      <th className="px-4 py-3 font-semibold">Default Location</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {customers.map((c) => (
                      <tr key={c.uid}>
                        <td className="px-4 py-3 font-semibold text-zinc-950">{c.displayName}</td>
                        <td className="px-4 py-3 text-zinc-600">{c.email}</td>
                        <td className="px-4 py-3 font-mono text-zinc-700">{c.phone || '—'}</td>
                        <td className="px-4 py-3 text-zinc-600">{c.defaultLocation || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* WEBSITE CONTENT CMS */}
        {activeTab === 'content' && (
          <form onSubmit={handleSaveCms} className="bg-white border border-zinc-200 rounded-2xl p-6 space-y-4 max-w-3xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Business Name</label>
                <input
                  type="text"
                  value={cmsDraft.businessName}
                  onChange={(e) => setCmsDraft({ ...cmsDraft, businessName: e.target.value })}
                  className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Owner Name</label>
                <input
                  type="text"
                  value={cmsDraft.ownerName}
                  onChange={(e) => setCmsDraft({ ...cmsDraft, ownerName: e.target.value })}
                  className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Hero Heading</label>
              <input
                type="text"
                value={cmsDraft.heroHeading}
                onChange={(e) => setCmsDraft({ ...cmsDraft, heroHeading: e.target.value })}
                className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Hero Description</label>
              <textarea
                rows={2}
                value={cmsDraft.heroDescription}
                onChange={(e) => setCmsDraft({ ...cmsDraft, heroDescription: e.target.value })}
                className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={cmsDraft.phone}
                  onChange={(e) => setCmsDraft({ ...cmsDraft, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">WhatsApp Number</label>
                <input
                  type="text"
                  value={cmsDraft.whatsappNumber}
                  onChange={(e) => setCmsDraft({ ...cmsDraft, whatsappNumber: e.target.value })}
                  className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Email</label>
                <input
                  type="email"
                  value={cmsDraft.email}
                  onChange={(e) => setCmsDraft({ ...cmsDraft, email: e.target.value })}
                  className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Depot Address</label>
                <input
                  type="text"
                  value={cmsDraft.address}
                  onChange={(e) => setCmsDraft({ ...cmsDraft, address: e.target.value })}
                  className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Office Hours</label>
                <input
                  type="text"
                  value={cmsDraft.officeHours}
                  onChange={(e) => setCmsDraft({ ...cmsDraft, officeHours: e.target.value })}
                  className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">About Us Story</label>
              <textarea
                rows={4}
                value={cmsDraft.aboutStory}
                onChange={(e) => setCmsDraft({ ...cmsDraft, aboutStory: e.target.value })}
                className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={cmsSaving}
              className="px-6 py-3 bg-orange-600 hover:bg-orange-500 text-white font-semibold text-sm rounded-xl"
            >
              {cmsSaving ? 'Publishing...' : 'Publish Website Content'}
            </button>
          </form>
        )}
      </main>
    </div>
  );
};
