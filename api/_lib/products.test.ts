import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ALL_MODULES,
  isLiteMayarProduct,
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
    assert.equal(productPriceForOffer(offer, 49000), 49000);
  });

  it('maps the lengkap product id to every module', () => {
    const offer = resolveOffer({
      productId: 'f9f4c109-0c10-4526-bc14-3279129949f2',
      productName: 'KidStack Paket Lengkap Semua Modul',
      paymentLink: 'https://flowsstack.myr.id/pl/kidstack-paket-lengkap-semua-modul-sekali-bayar',
      paymentLinkAmount: 69000,
    });
    assert.equal(offer, 'lengkap');
    assert.deepEqual(modulesForOffer(offer), ALL_MODULES);
    assert.equal(productPriceForOffer(offer, 69000), 69000);
  });

  it('maps the upgrade product id to the remaining modules', () => {
    const offer = resolveOffer({
      productId: 'bb6b1302-5f6f-4bb2-ac33-32a4e547aaaf',
      productName: 'KidStack Upgrade ke Paket Lengkap',
      paymentLink: 'https://flowsstack.myr.id/pl/kidstack-upgrade-ke-paket-lengkap',
      paymentLinkAmount: 29000,
    });
    assert.equal(offer, 'upsell');
    assert.deepEqual(modulesForOffer(offer), [
      'hitung_bersusun',
      'cambridge',
      'english',
      'merdeka',
      'flashcard',
      'bonus',
    ]);
    assert.equal(productPriceForOffer(offer, 29000), 29000);
  });

  it('does not treat the Lite product as a KidStack entitlement', () => {
    assert.equal(isLiteMayarProduct('f98b8efc-63df-446d-901b-48620b298e76'), true);
    assert.equal(isLiteMayarProduct('95274600-4409-4f88-9357-cbbe1d33d861'), false);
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
