import React, { useMemo, useState } from 'react';
import { Check, Eye, Package, Plus, Search, X } from 'lucide-react';
import { PRODUCT_CATEGORIES, Product, ProductCategory } from '../types';
import { filterCatalogProducts, formatNaira } from '../utils/validation';

interface CatalogSectionProps {
  products: Product[];
  selectedCategory: ProductCategory | 'All';
  onSelectCategory: (category: ProductCategory | 'All') => void;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  onAddToBasket: (product: Product, quantity: number) => void;
  onQuickEnquiryProduct: (product: Product) => void;
}

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  products,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchQueryChange,
  onAddToBasket,
  onQuickEnquiryProduct,
}) => {
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [detailQty, setDetailQty] = useState(1);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const filteredProducts = useMemo(
    () => filterCatalogProducts(products, selectedCategory, searchQuery),
    [products, selectedCategory, searchQuery]
  );

  const handleAdd = (product: Product, qty = 1) => {
    onAddToBasket(product, qty);
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1500);
  };

  return (
    <section id="catalog" className="bg-zinc-50 py-16 border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Section Header + Search */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-orange-600 uppercase">
              Wholesale &amp; Retail Supply Catalog
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-zinc-950 tracking-tight">
              Quality Construction Materials Ready for Dispatch
            </h2>
            <p className="text-sm sm:text-base text-zinc-600">
              Browse verified building materials across all 14 categories. Add items to your Enquiry Basket for
              multi-item quotations or direct site delivery orders.
            </p>
          </div>

          <div className="w-full lg:w-96">
            <label htmlFor="catalog-search" className="sr-only">
              Search building materials
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="catalog-search"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                placeholder="Search cement, iron rods, tiles, SKU..."
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-zinc-300 rounded-xl text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              />
            </div>
          </div>
        </div>

        {/* Interactive Category Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Product categories">
          <button
            type="button"
            onClick={() => onSelectCategory('All')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === 'All'
                ? 'bg-zinc-950 text-white'
                : 'bg-white text-zinc-700 border border-zinc-200 hover:border-orange-500 hover:text-zinc-950'
            }`}
          >
            All Categories ({products.length})
          </button>
          {PRODUCT_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => onSelectCategory(category)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === category
                  ? 'bg-orange-600 text-white'
                  : 'bg-white text-zinc-700 border border-zinc-200 hover:border-orange-500 hover:text-zinc-950'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded-2xl p-12 text-center space-y-3">
            <Package className="w-10 h-10 text-zinc-400 mx-auto" />
            <h3 className="font-display text-lg font-bold text-zinc-900">No matching materials found</h3>
            <p className="text-sm text-zinc-600 max-w-md mx-auto">
              Try clearing your search filter or submit a custom enquiry below for special-order construction items.
            </p>
            <button
              type="button"
              onClick={() => {
                onSelectCategory('All');
                onSearchQueryChange('');
              }}
              className="px-4 py-2 bg-zinc-950 text-white text-xs font-semibold rounded-lg hover:bg-zinc-800 transition-colors"
            >
              Reset Catalog Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="catalog-grid">
            {filteredProducts.map((product) => {
              const isAdded = justAddedId === product.id;
              return (
                <article
                  key={product.id}
                  className="bg-white border border-zinc-200 rounded-2xl overflow-hidden flex flex-col hover:border-zinc-300 hover:shadow-md transition-all duration-150"
                >
                  <div className="aspect-[4/3] w-full bg-zinc-100 relative overflow-hidden">
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                        <span className="font-semibold text-orange-600 truncate">{product.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums shrink-0">{product.sku}</span>
                      </div>

                      <h3 className="font-display text-lg font-bold text-zinc-950 leading-snug">
                        {product.name}
                      </h3>

                      <p className="text-sm text-zinc-600 leading-relaxed line-clamp-2">{product.description}</p>
                    </div>

                    <div className="pt-3 border-t border-zinc-100 space-y-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <div>
                          {product.priceOnRequest || product.priceNgn <= 0 ? (
                            <span className="font-display text-base font-bold text-zinc-950">
                              Request Price
                            </span>
                          ) : (
                            <span className="font-mono text-lg font-bold text-zinc-950 tabular-nums">
                              {formatNaira(product.priceNgn)}
                            </span>
                          )}
                          <span className="text-xs text-zinc-500 ml-1.5">/ {product.unit}</span>
                        </div>
                        <span
                          className={`text-xs font-medium ${
                            product.inStock ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {product.inStock ? 'In Stock' : 'On Order'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAdd(product, 1)}
                          aria-label={`Add ${product.name} to enquiry`}
                          className={`flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                            isAdded
                              ? 'bg-emerald-600 text-white'
                              : 'bg-orange-600 hover:bg-orange-500 text-white'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Added to Basket</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              <span>Add to Enquiry</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setDetailProduct(product);
                            setDetailQty(1);
                          }}
                          aria-label={`View details for ${product.name}`}
                          className="inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-lg border border-zinc-200 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 text-xs font-semibold transition-colors shrink-0"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Details</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Product Detail Modal */}
      {detailProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={detailProduct.name}
        >
          <div className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden border border-zinc-200 shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 bg-zinc-950 text-white">
              <div className="text-xs font-mono text-orange-500">{detailProduct.sku}</div>
              <button
                type="button"
                onClick={() => setDetailProduct(null)}
                aria-label="Close product details"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2">
              <div className="bg-zinc-100 aspect-[4/3] sm:aspect-auto">
                <img
                  src={detailProduct.imageUrl}
                  alt={detailProduct.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-orange-600">{detailProduct.category}</p>
                  <h3 className="font-display text-xl font-bold text-zinc-950">{detailProduct.name}</h3>
                  <p className="text-sm text-zinc-600 leading-relaxed">{detailProduct.description}</p>
                  <div className="pt-2">
                    <span className="font-mono text-xl font-bold text-zinc-950 tabular-nums">
                      {detailProduct.priceOnRequest || detailProduct.priceNgn <= 0
                        ? 'Price on Request'
                        : formatNaira(detailProduct.priceNgn)}
                    </span>
                    <span className="text-xs text-zinc-500 ml-1.5">per {detailProduct.unit}</span>
                  </div>
                </div>

                <div className="space-y-3 pt-3 border-t border-zinc-100">
                  <div className="flex items-center gap-3">
                    <label htmlFor="detail-qty" className="text-xs font-semibold text-zinc-700">
                      Quantity
                    </label>
                    <input
                      id="detail-qty"
                      type="number"
                      min={1}
                      max={10000}
                      value={detailQty}
                      onChange={(e) => setDetailQty(Math.max(1, Number(e.target.value) || 1))}
                      className="w-24 px-3 py-1.5 border border-zinc-300 rounded-lg text-sm font-mono tabular-nums"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        handleAdd(detailProduct, detailQty);
                        setDetailProduct(null);
                      }}
                      className="w-full py-2.5 px-4 bg-orange-600 hover:bg-orange-500 text-white text-sm font-semibold rounded-lg transition-colors"
                    >
                      Add {detailQty} to Enquiry Basket
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const chosen = detailProduct;
                        setDetailProduct(null);
                        onQuickEnquiryProduct(chosen);
                      }}
                      className="w-full py-2.5 px-4 bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-semibold rounded-lg transition-colors"
                    >
                      Send Direct Enquiry for This Item
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
