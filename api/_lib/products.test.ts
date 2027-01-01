import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  modulesForOffer,
  parseAmount,
  productPriceForOffer,
  resolveOffer,
} from './products.ts';
import { sanitizeCapiError } from './metaCapi.ts';

describe('Mayar product mapping', () => {
  it('maps the live front product id to perkalian', () => {
    const offer = resolveOffer({
      productId: '95274600-4409-4f88-9357-cbbe1d33d861',
      productName: 'Kids Math - 30 Hari Kuasai Perkalian',
      paymentLinkAmount: 49000,
    });
    assert.equal(offer, 'front');
    assert.deepEqual(modulesForOffer(offer), ['perkalian']);
  });

  it('uses payment link amount as CAPI product price', () => {
    assert.equal(productPriceForOffer('front', 49000), 49000);
    assert.equal(parseAmount('49000'), 49000);
  });

  it('strips tokens from CAPI error text', () => {
    const sanitized = sanitizeCapiError('failed access_token=SECRETTOKEN123 and more');
    assert.equal(sanitized?.includes('SECRETTOKEN123'), false);
    assert.equal(sanitized?.includes('REDACTED'), true);
  });
});
