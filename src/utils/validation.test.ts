import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppLink,
  filterCatalogProducts,
  formatNaira,
  generateSafeId,
  generateTrackingCode,
  ID_PATTERN,
  summarizeBasketItems,
  TRACKING_CODE_PATTERN,
  validateEnquiryInput,
  validateProductInput,
} from './validation';
import { Product } from '../types';

test('formatNaira formats NGN currency cleanly', () => {
  assert.equal(formatNaira(9200), '₦9,200');
  assert.equal(formatNaira(0), '₦0');
  assert.equal(formatNaira(-100), '₦0');
});

test('generateTrackingCode and generateSafeId match Firestore rule patterns', () => {
  const code = generateTrackingCode(2026);
  assert.equal(TRACKING_CODE_PATTERN.test(code), true);
  const id = generateSafeId('enq');
  assert.equal(ID_PATTERN.test(id), true);
  assert.ok(id.length <= 128);
});

test('buildWhatsAppLink normalizes Nigerian 0-prefix phone numbers', () => {
  const url = buildWhatsAppLink('0803 123 4567', 'Hello Ajala');
  assert.ok(url.startsWith('https://wa.me/2348031234567?text='));
});

test('summarizeBasketItems calculates totals and tracks unpriced items', () => {
  const p1: Product = {
    id: 'p1',
    sku: 'CEM-01',
    name: 'Dangote 3X Cement',
    category: 'Cement',
    description: '50kg 42.5N Portland limestone cement',
    unit: '50kg Bag',
    priceNgn: 9200,
    priceOnRequest: false,
    imageUrl: '/img.jpg',
    inStock: true,
    featured: true,
  };
  const p2: Product = {
    id: 'p2',
    sku: 'ROF-01',
    name: 'Long-Span Aluminium Sheet',
    category: 'Roofing sheets',
    description: 'Custom cut 0.55mm gauge',
    unit: 'Square Metre',
    priceNgn: 0,
    priceOnRequest: true,
    imageUrl: '/img2.jpg',
    inStock: true,
    featured: false,
  };

  const summary = summarizeBasketItems([
    { product: p1, quantity: 10 },
    { product: p2, quantity: 25 },
  ]);

  assert.equal(summary.itemCount, 2);
  assert.equal(summary.estimatedTotalNgn, 92000);
  assert.equal(summary.hasUnpricedItems, true);
  assert.ok(summary.itemsSummary.includes('Dangote 3X Cement (10 × 50kg Bag)'));
});

test('filterCatalogProducts filters by category and search query', () => {
  const items: Product[] = [
    {
      id: 'p1',
      sku: 'CEM-01',
      name: 'Portland Cement 42.5N',
      category: 'Cement',
      description: 'High strength structural cement',
      unit: '50kg Bag',
      priceNgn: 9200,
      priceOnRequest: false,
      imageUrl: '/img.jpg',
      inStock: true,
      featured: true,
    },
    {
      id: 'p2',
      sku: 'STL-12',
      name: '12mm High-Yield Iron Rod',
      category: 'Iron rods and steel',
      description: 'BS4449 reinforcement bar',
      unit: 'Length (12m)',
      priceNgn: 11500,
      priceOnRequest: false,
      imageUrl: '/img.jpg',
      inStock: true,
      featured: true,
    },
  ];

  assert.equal(filterCatalogProducts(items, 'Cement', '').length, 1);
  assert.equal(filterCatalogProducts(items, 'All', 'rebar').length, 0);
  assert.equal(filterCatalogProducts(items, 'All', 'iron').length, 1);
});

test('validateEnquiryInput catches missing fields and accepts valid Nigerian enquiry', () => {
  const err = validateEnquiryInput({
    fullName: 'A',
    phone: '123',
    email: 'invalid',
    location: 'L',
    productRequired: '',
    quantityRequired: '',
    deliveryAddress: 'ab',
    message: '',
  });
  assert.ok(err !== null);

  const ok = validateEnquiryInput({
    fullName: 'Chinedu Okafor',
    phone: '+234 803 555 0199',
    email: 'chinedu@buildng.com',
    location: 'Lekki, Lagos',
    productRequired: 'Dangote 3X Cement',
    quantityRequired: '200 Bags',
    deliveryAddress: 'Plot 14 Admiralty Way, Lekki Phase 1, Lagos',
    message: 'Need morning crane offload delivery.',
  });
  assert.equal(ok, null);
});

test('validateProductInput validates category and lengths', () => {
  const bad = validateProductInput({
    sku: 'X',
    name: 'Ok',
    category: 'Invalid Category',
    description: 'Short',
    unit: 'Bag',
    priceNgn: 5000,
    priceOnRequest: false,
    imageUrl: '/img.jpg',
  });
  assert.ok(bad !== null);

  const good = validateProductInput({
    sku: 'CEM-425',
    name: 'Lafarge Elephant Cement',
    category: 'Cement',
    description: 'Supaset 42.5R rapid-hardening Portland cement for structural concrete.',
    unit: '50kg Bag',
    priceNgn: 9400,
    priceOnRequest: false,
    imageUrl: '/src/assets/images/product_cement_steel_1797184763191.jpg',
  });
  assert.equal(good, null);
});
