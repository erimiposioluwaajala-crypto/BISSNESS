import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ID_PATTERN, LIMITS, TRACKING_CODE_PATTERN } from './src/utils/validation';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const blueprintPath = path.resolve(process.cwd(), 'firebase-blueprint.json');
const rulesText = fs.readFileSync(rulesPath, 'utf-8');
const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf-8'));

test('firestore.rules enforces default-deny catch-all and rules_version 2', () => {
  assert.ok(rulesText.includes("rules_version = '2';"));
  assert.ok(rulesText.includes('match /{document=**} {\n      allow read, write: if false;\n    }'));
});

test('firestore.rules covers every collection declared in firebase-blueprint.json', () => {
  const expectedMatches = [
    'match /products/{productId}',
    'match /enquiries/{enquiryId}',
    'match /quotations/{quoteId}',
    'match /items/{itemId}',
    'match /orders/{orderId}',
    'match /orderTracking/{trackingCode}',
    'match /users/{userId}',
    'match /admins/{adminId}',
    'match /siteContent/{docId}',
    'match /testimonials/{testimonialId}',
  ];
  for (const m of expectedMatches) {
    assert.ok(rulesText.includes(m), `Missing rule block for ${m}`);
  }
  assert.ok(Object.keys(blueprint.firestore).length >= 10);
});

test('Dirty Dozen security invariants are encoded in firestore.rules and limits', () => {
  // 1 & 2: Admin-only product mutations
  assert.ok(rulesText.includes('allow create: if isAdmin() && isValidId(productId)'));
  // 3: Shadow field rejection via hasAll + hasOnly
  assert.ok(rulesText.includes('data.keys().hasOnly(['));
  // 4: ID Poisoning guard rejects >128 chars or punctuation
  assert.equal(ID_PATTERN.test('bad!id*with_punctuation'), false);
  assert.ok('a'.repeat(129).length > LIMITS.idMax);
  // 5 & 6: PII isolation & orderTracking list disabled
  assert.ok(rulesText.includes('allow list: if false;'));
  assert.ok(rulesText.includes('resource.data.customerUid == request.auth.uid'));
  // 7: Status shortcutting blocked on create
  assert.ok(rulesText.includes("incoming().status == 'pending'"));
  // 8: Customer UID spoofing blocked
  assert.ok(rulesText.includes('isValidCustomerUid(incoming().customerUid)'));
  // 9: Timestamp forgery blocked via request.time
  assert.ok(rulesText.includes('incoming().createdAt == request.time'));
  assert.ok(rulesText.includes('incoming().updatedAt == request.time'));
  // 10 & 11: Email verified required for admin & signed-in checks
  assert.ok(rulesText.includes('request.auth.token.email_verified == true'));
  // 12: Quotation terminal state & customer action lock
  assert.ok(rulesText.includes("existing().status == 'quoted'"));
  assert.ok(rulesText.includes("incoming().diff(existing()).affectedKeys().hasOnly(['status', 'updatedAt'])"));
  // Tracking code regex enforcement
  assert.equal(TRACKING_CODE_PATTERN.test('AJL-2026-AB12CD'), true);
  assert.equal(TRACKING_CODE_PATTERN.test('BAD-CODE'), false);
});
