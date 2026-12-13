import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, db, handleFirestoreError, OperationType, storage } from '../firebase';
import {
  BasketItem,
  EnquiryRecord,
  EnquiryStatus,
  LineItemRecord,
  OrderRecord,
  OrderStatus,
  OrderTrackingRecord,
  PaymentMethod,
  Product,
  QuotationRecord,
  QuotationStatus,
  SiteContentRecord,
  TestimonialRecord,
  UserProfileRecord,
} from '../types';
import {
  generateSafeId,
  generateTrackingCode,
  LIMITS,
  summarizeBasketItems,
  TRACKING_CODE_PATTERN,
} from '../utils/validation';

const FORMSPREE_ENDPOINT =
  (import.meta.env.VITE_FORMSPREE_ENDPOINT as string | undefined) || 'https://formspree.io/f/xvkrardd';

async function notifyFormspree(payload: Record<string, string | number>): Promise<void> {
  if (!FORMSPREE_ENDPOINT) return;
  try {
    await fetch(FORMSPREE_ENDPOINT, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch {
    // Firestore persistence already succeeded; avoid blocking confirmation if network blocks third-party mail relay
  }
}

export async function fetchProductsFromFirestore(): Promise<Product[]> {
  try {
    const q = query(collection(db, 'products'), orderBy('name'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Product);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'products');
  }
}

export async function saveProductToFirestore(
  product: Omit<Product, 'createdAt' | 'updatedAt' | 'isSeedOnly'>,
  isNew: boolean
): Promise<void> {
  const path = `products/${product.id}`;
  try {
    const docRef = doc(db, 'products', product.id);
    if (isNew) {
      await setDoc(docRef, {
        id: product.id,
        sku: product.sku.trim().slice(0, LIMITS.skuMax),
        name: product.name.trim().slice(0, LIMITS.nameMax),
        category: product.category,
        description: product.description.trim().slice(0, LIMITS.descriptionMax),
        unit: product.unit.trim().slice(0, LIMITS.unitMax),
        priceNgn: product.priceOnRequest ? 0 : Math.max(0, Number(product.priceNgn) || 0),
        priceOnRequest: Boolean(product.priceOnRequest),
        imageUrl: product.imageUrl.trim().slice(0, LIMITS.imageUrlMax),
        inStock: Boolean(product.inStock),
        featured: Boolean(product.featured),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, {
        sku: product.sku.trim().slice(0, LIMITS.skuMax),
        name: product.name.trim().slice(0, LIMITS.nameMax),
        category: product.category,
        description: product.description.trim().slice(0, LIMITS.descriptionMax),
        unit: product.unit.trim().slice(0, LIMITS.unitMax),
        priceNgn: product.priceOnRequest ? 0 : Math.max(0, Number(product.priceNgn) || 0),
        priceOnRequest: Boolean(product.priceOnRequest),
        imageUrl: product.imageUrl.trim().slice(0, LIMITS.imageUrlMax),
        inStock: Boolean(product.inStock),
        featured: Boolean(product.featured),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteProductFromFirestore(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function seedCatalogBatchToFirestore(products: Product[]): Promise<number> {
  const subset = products.slice(0, 10);
  try {
    const batch = writeBatch(db);
    for (const item of subset) {
      const refDoc = doc(db, 'products', item.id);
      batch.set(refDoc, {
        id: item.id,
        sku: item.sku,
        name: item.name,
        category: item.category,
        description: item.description,
        unit: item.unit,
        priceNgn: item.priceOnRequest ? 0 : item.priceNgn,
        priceOnRequest: item.priceOnRequest,
        imageUrl: item.imageUrl,
        inStock: item.inStock,
        featured: item.featured,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return subset.length;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'products');
  }
}

export async function uploadProductImageFile(file: File, productId: string): Promise<string> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storageRef = ref(storage, `products/${productId}/${Date.now()}_${safeName}`);
  await uploadBytes(storageRef, file);
  return await getDownloadURL(storageRef);
}

export async function submitEnquiry(input: {
  fullName: string;
  phone: string;
  email: string;
  location: string;
  productRequired: string;
  quantityRequired: string;
  deliveryAddress: string;
  message: string;
}): Promise<{ id: string; trackingCode: string }> {
  const id = generateSafeId('enq');
  const trackingCode = generateTrackingCode();
  const uid = auth.currentUser?.emailVerified ? auth.currentUser.uid : '';

  try {
    const batch = writeBatch(db);
    const enqRef = doc(db, 'enquiries', id);
    const trackRef = doc(db, 'orderTracking', trackingCode);

    batch.set(enqRef, {
      id,
      trackingCode,
      fullName: input.fullName.trim().slice(0, LIMITS.nameMax),
      phone: input.phone.trim().slice(0, LIMITS.phoneMax),
      email: input.email.trim().slice(0, LIMITS.emailMax),
      location: input.location.trim().slice(0, LIMITS.locationMax),
      productRequired: input.productRequired.trim().slice(0, LIMITS.productRequiredMax),
      quantityRequired: input.quantityRequired.trim().slice(0, LIMITS.quantityRequiredMax),
      deliveryAddress: input.deliveryAddress.trim().slice(0, LIMITS.addressMax),
      message: input.message.trim().slice(0, LIMITS.messageMax),
      status: 'pending',
      adminNotes: '',
      customerUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(trackRef, {
      trackingCode,
      recordType: 'enquiry',
      status: 'pending',
      city: input.location.trim().slice(0, LIMITS.locationMax),
      itemCount: 1,
      summaryLabel: `${input.productRequired.trim()} (${input.quantityRequired.trim()})`.slice(0, 200),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
    void notifyFormspree({
      _subject: `AJALA Enquiry (${trackingCode}): ${input.productRequired.trim()}`,
      submissionType: 'Customer Enquiry',
      trackingCode,
      fullName: input.fullName.trim(),
      phone: input.phone.trim(),
      email: input.email.trim(),
      location: input.location.trim(),
      productRequired: input.productRequired.trim(),
      quantityRequired: input.quantityRequired.trim(),
      deliveryAddress: input.deliveryAddress.trim(),
      message: input.message.trim() || 'No additional notes',
    });
    return { id, trackingCode };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `enquiries/${id}`);
  }
}

export async function submitQuotationRequest(input: {
  customerName: string;
  phone: string;
  email: string;
  location: string;
  deliveryAddress: string;
  notes: string;
  items: BasketItem[];
}): Promise<{ id: string; trackingCode: string }> {
  const id = generateSafeId('quo');
  const trackingCode = generateTrackingCode();
  const uid = auth.currentUser?.emailVerified ? auth.currentUser.uid : '';
  const summary = summarizeBasketItems(input.items);

  try {
    const batch = writeBatch(db);
    const quoteRef = doc(db, 'quotations', id);
    const trackRef = doc(db, 'orderTracking', trackingCode);

    batch.set(quoteRef, {
      id,
      trackingCode,
      customerName: input.customerName.trim().slice(0, LIMITS.nameMax),
      phone: input.phone.trim().slice(0, LIMITS.phoneMax),
      email: input.email.trim().slice(0, LIMITS.emailMax),
      location: input.location.trim().slice(0, LIMITS.locationMax),
      deliveryAddress: input.deliveryAddress.trim().slice(0, LIMITS.addressMax),
      notes: input.notes.trim().slice(0, LIMITS.messageMax),
      itemsSummary: summary.itemsSummary,
      itemCount: summary.itemCount,
      estimatedTotalNgn: summary.estimatedTotalNgn,
      quotedTotalNgn: 0,
      adminResponse: '',
      status: 'pending',
      customerUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    for (const entry of input.items) {
      const itemId = generateSafeId('itm');
      const itemRef = doc(db, 'quotations', id, 'items', itemId);
      batch.set(itemRef, {
        id: itemId,
        productId: entry.product.id,
        productName: entry.product.name.slice(0, LIMITS.nameMax),
        unit: entry.product.unit.slice(0, LIMITS.unitMax),
        quantity: Math.max(1, Math.floor(entry.quantity)),
        unitPriceNgn: entry.product.priceOnRequest ? 0 : entry.product.priceNgn,
        customerUid: uid,
      });
    }

    batch.set(trackRef, {
      trackingCode,
      recordType: 'quotation',
      status: 'pending',
      city: input.location.trim().slice(0, LIMITS.locationMax),
      itemCount: summary.itemCount,
      summaryLabel: `${summary.itemCount} material line(s) quoted for ${input.location.trim()}`.slice(0, 200),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
    void notifyFormspree({
      _subject: `AJALA Quotation Request (${trackingCode}) — ${summary.itemCount} item(s)`,
      submissionType: 'Quotation Request',
      trackingCode,
      customerName: input.customerName.trim(),
      phone: input.phone.trim(),
      email: input.email.trim(),
      location: input.location.trim(),
      deliveryAddress: input.deliveryAddress.trim(),
      itemsSummary: summary.itemsSummary,
      estimatedSubtotalNgn: summary.estimatedTotalNgn,
      notes: input.notes.trim() || 'No additional notes',
    });
    return { id, trackingCode };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `quotations/${id}`);
  }
}

export async function submitOrderRequest(input: {
  customerName: string;
  phone: string;
  email: string;
  deliveryAddress: string;
  city: string;
  preferredDate: string;
  paymentMethod: PaymentMethod;
  deliveryNotes: string;
  items: BasketItem[];
}): Promise<{ id: string; trackingCode: string }> {
  const id = generateSafeId('ord');
  const trackingCode = generateTrackingCode();
  const uid = auth.currentUser?.emailVerified ? auth.currentUser.uid : '';
  const summary = summarizeBasketItems(input.items);

  try {
    const batch = writeBatch(db);
    const orderRef = doc(db, 'orders', id);
    const trackRef = doc(db, 'orderTracking', trackingCode);

    batch.set(orderRef, {
      id,
      trackingCode,
      customerName: input.customerName.trim().slice(0, LIMITS.nameMax),
      phone: input.phone.trim().slice(0, LIMITS.phoneMax),
      email: input.email.trim().slice(0, LIMITS.emailMax),
      deliveryAddress: input.deliveryAddress.trim().slice(0, LIMITS.addressMax),
      city: input.city.trim().slice(0, LIMITS.locationMax),
      preferredDate: input.preferredDate.trim().slice(0, 40),
      itemsSummary: summary.itemsSummary,
      itemCount: summary.itemCount,
      totalAmountNgn: summary.estimatedTotalNgn,
      paymentMethod: input.paymentMethod,
      status: 'pending',
      deliveryNotes: input.deliveryNotes.trim().slice(0, 1000),
      customerUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    for (const entry of input.items) {
      const itemId = generateSafeId('itm');
      const itemRef = doc(db, 'orders', id, 'items', itemId);
      batch.set(itemRef, {
        id: itemId,
        productId: entry.product.id,
        productName: entry.product.name.slice(0, LIMITS.nameMax),
        unit: entry.product.unit.slice(0, LIMITS.unitMax),
        quantity: Math.max(1, Math.floor(entry.quantity)),
        unitPriceNgn: entry.product.priceOnRequest ? 0 : entry.product.priceNgn,
        customerUid: uid,
      });
    }

    batch.set(trackRef, {
      trackingCode,
      recordType: 'order',
      status: 'pending',
      city: input.city.trim().slice(0, LIMITS.locationMax),
      itemCount: summary.itemCount,
      summaryLabel: `${summary.itemCount} material line(s) scheduled for ${input.city.trim()}`.slice(0, 200),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
    void notifyFormspree({
      _subject: `AJALA Delivery Order (${trackingCode}) — ${summary.itemCount} item(s)`,
      submissionType: 'Delivery Order',
      trackingCode,
      customerName: input.customerName.trim(),
      phone: input.phone.trim(),
      email: input.email.trim(),
      city: input.city.trim(),
      deliveryAddress: input.deliveryAddress.trim(),
      preferredDate: input.preferredDate.trim(),
      paymentMethod: input.paymentMethod,
      itemsSummary: summary.itemsSummary,
      estimatedTotalNgn: summary.estimatedTotalNgn,
      deliveryNotes: input.deliveryNotes.trim() || 'No additional notes',
    });
    return { id, trackingCode };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `orders/${id}`);
  }
}

export async function lookupTrackingCode(code: string): Promise<OrderTrackingRecord | null> {
  const clean = code.trim().toUpperCase();
  if (!TRACKING_CODE_PATTERN.test(clean)) {
    return null;
  }
  const path = `orderTracking/${clean}`;
  try {
    const snap = await getDoc(doc(db, 'orderTracking', clean));
    return snap.exists() ? (snap.data() as OrderTrackingRecord) : null;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function fetchMyCustomerRecords(uid: string): Promise<{
  enquiries: EnquiryRecord[];
  quotations: QuotationRecord[];
  orders: OrderRecord[];
}> {
  try {
    const [enqSnap, quoSnap, ordSnap] = await Promise.all([
      getDocs(query(collection(db, 'enquiries'), where('customerUid', '==', uid), limit(30))),
      getDocs(query(collection(db, 'quotations'), where('customerUid', '==', uid), limit(30))),
      getDocs(query(collection(db, 'orders'), where('customerUid', '==', uid), limit(30))),
    ]);
    return {
      enquiries: enqSnap.docs.map((d) => d.data() as EnquiryRecord),
      quotations: quoSnap.docs.map((d) => d.data() as QuotationRecord),
      orders: ordSnap.docs.map((d) => d.data() as OrderRecord),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'customer_records');
  }
}

export async function customerRespondToQuotation(
  quoteId: string,
  trackingCode: string,
  decision: 'accepted' | 'declined'
): Promise<void> {
  const path = `quotations/${quoteId}`;
  try {
    await updateDoc(doc(db, 'quotations', quoteId), {
      status: decision,
      updatedAt: serverTimestamp(),
    });
    // Note: orderTracking update is admin-only by security rules, so customer decision updates quotation directly.
    void trackingCode;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function fetchAllAdminData(): Promise<{
  enquiries: EnquiryRecord[];
  quotations: QuotationRecord[];
  orders: OrderRecord[];
  users: UserProfileRecord[];
}> {
  try {
    const [enqSnap, quoSnap, ordSnap, usrSnap] = await Promise.all([
      getDocs(query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'), limit(50))),
      getDocs(query(collection(db, 'quotations'), orderBy('createdAt', 'desc'), limit(50))),
      getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(50))),
      getDocs(query(collection(db, 'users'), limit(50))),
    ]);
    return {
      enquiries: enqSnap.docs.map((d) => d.data() as EnquiryRecord),
      quotations: quoSnap.docs.map((d) => d.data() as QuotationRecord),
      orders: ordSnap.docs.map((d) => d.data() as OrderRecord),
      users: usrSnap.docs.map((d) => d.data() as UserProfileRecord),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'admin_dashboard');
  }
}

export async function fetchLineItemsForParent(
  parentCollection: 'quotations' | 'orders',
  parentId: string
): Promise<LineItemRecord[]> {
  const path = `${parentCollection}/${parentId}/items`;
  try {
    const snap = await getDocs(query(collection(db, parentCollection, parentId, 'items'), limit(50)));
    return snap.docs.map((d) => d.data() as LineItemRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminUpdateEnquiry(
  enquiryId: string,
  trackingCode: string,
  status: EnquiryStatus,
  adminNotes: string
): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'enquiries', enquiryId), {
      status,
      adminNotes: adminNotes.trim().slice(0, 1000),
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'orderTracking', trackingCode), {
      status,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `enquiries/${enquiryId}`);
  }
}

export async function adminRespondToQuotation(
  quoteId: string,
  trackingCode: string,
  quotedTotalNgn: number,
  adminResponse: string,
  status: QuotationStatus
): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'quotations', quoteId), {
      quotedTotalNgn: Math.max(0, Number(quotedTotalNgn) || 0),
      adminResponse: adminResponse.trim().slice(0, 1500),
      status,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'orderTracking', trackingCode), {
      status,
      summaryLabel: `Official quote ready: ₦${Math.round(quotedTotalNgn).toLocaleString('en-NG')}`.slice(0, 200),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `quotations/${quoteId}`);
  }
}

export async function adminUpdateOrderStatus(
  orderId: string,
  trackingCode: string,
  status: OrderStatus,
  deliveryNotes: string
): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'orders', orderId), {
      status,
      deliveryNotes: deliveryNotes.trim().slice(0, 1000),
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'orderTracking', trackingCode), {
      status,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
  }
}

export async function fetchSiteContentFromFirestore(): Promise<SiteContentRecord | null> {
  try {
    const snap = await getDoc(doc(db, 'siteContent', 'main'));
    return snap.exists() ? (snap.data() as SiteContentRecord) : null;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'siteContent/main');
  }
}

export async function saveSiteContentToFirestore(content: SiteContentRecord): Promise<void> {
  try {
    await setDoc(doc(db, 'siteContent', 'main'), {
      ...content,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'siteContent/main');
  }
}

export async function fetchTestimonialsFromFirestore(): Promise<TestimonialRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'testimonials'), limit(20)));
    return snap.docs.map((d) => d.data() as TestimonialRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'testimonials');
  }
}

export async function upsertUserProfile(profile: {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  defaultLocation?: string;
  defaultAddress?: string;
}): Promise<UserProfileRecord> {
  const path = `users/${profile.uid}`;
  try {
    const userRef = doc(db, 'users', profile.uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      const record: UserProfileRecord = {
        uid: profile.uid,
        displayName: profile.displayName.slice(0, LIMITS.nameMax) || 'Customer',
        email: profile.email.slice(0, LIMITS.emailMax),
        phone: (profile.phone || '').slice(0, LIMITS.phoneMax),
        defaultLocation: (profile.defaultLocation || '').slice(0, LIMITS.locationMax),
        defaultAddress: (profile.defaultAddress || '').slice(0, LIMITS.addressMax),
      };
      await setDoc(userRef, {
        ...record,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return record;
    } else {
      const existing = snap.data() as UserProfileRecord;
      if (profile.phone !== undefined || profile.defaultLocation !== undefined || profile.defaultAddress !== undefined) {
        await updateDoc(userRef, {
          displayName: profile.displayName.slice(0, LIMITS.nameMax) || existing.displayName,
          phone: (profile.phone ?? existing.phone).slice(0, LIMITS.phoneMax),
          defaultLocation: (profile.defaultLocation ?? existing.defaultLocation).slice(0, LIMITS.locationMax),
          defaultAddress: (profile.defaultAddress ?? existing.defaultAddress).slice(0, LIMITS.addressMax),
          updatedAt: serverTimestamp(),
        });
      }
      return existing;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}
