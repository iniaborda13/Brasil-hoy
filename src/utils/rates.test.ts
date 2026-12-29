import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BASELINE_SNAPSHOT,
  buildComparison,
  filterPaymentOptions,
  formatClockHHMM,
  formatRelativeTime,
  getCountryConfig,
  sanitizeBrlAmount,
} from './rates';
import { getPaymentMethodInfo } from '../data/paymentInfo';
import type { MarketSnapshot } from '../types/rates';

const sampleSnapshot: MarketSnapshot = {
  ...BASELINE_SNAPSHOT,
  source: 'live',
  dolar: {
    mep: 1664.79,
    tarjeta: 2151.5,
    oficial: 1655,
    cripto: 1750,
    blue: 1705,
  },
  criptoya: {
    belo: 1770,
    lemoncash: 1787.6,
    fiwind: 1770,
    bitso: 1772.9,
  },
  pixQuotes: {
    cocos: { brlArsAsk: 309.75, usdBrlBid: 5.341 },
    global66: { brlArsAsk: 313.55, usdBrlBid: 5.227 },
    mercadopago: { brlArsAsk: 315.23 },
    ripiopix: { brlArsAsk: 316.46 },
    fiwind: { brlArsAsk: 317.73, usdtBrlBid: 5.571 },
    belopix: { brlArsAsk: 319.47, usdtBrlBid: 5.54 },
    prex: { brlArsAsk: 319.64, usdBrlBid: 5.52 },
    lemoncashpix: { brlArsAsk: 323.17, usdtBrlBid: 5.532 },
    wallbit: { usdBrlBid: 5.54 },
  },
  usdtBrl: 5.7,
  usdBrl: 5.65,
  fxRates: {
    USD: 1,
    EUR: 0.93,
    BRL: 5.65,
    UYU: 41.4,
    CLP: 1014,
    COP: 3427,
    VES: 949,
  },
};

test('Argentina includes Pix, Real Cocos card, bank USD, Efectivo, and verified perks', () => {
  const result = buildComparison(sampleSnapshot, 100, 'AR');

  const cocosPix = result.options.find((o) => o.id === 'cocos');
  assert.ok(cocosPix);
  assert.equal(cocosPix.unitRate, 309.75);
  assert.equal(cocosPix.status, 'live');

  const realCocos = result.options.find((o) => o.id === 'real_cocos_card');
  assert.ok(realCocos);
  assert.equal(realCocos.perk, 'Pagando con tarjeta');
  assert.ok(realCocos.unitRate < cocosPix.unitRate);

  const global66 = result.options.find((o) => o.id === 'global66');
  assert.ok(global66);
  assert.match(global66.perk ?? '', /Seguro de viaje/i);

  const ripio = result.options.find((o) => o.id === 'ripiopix');
  assert.ok(ripio);
  assert.match(ripio.perk ?? '', /Cashback/i);

  const credicoop = result.options.find((o) => o.id === 'banco_credicoop');
  assert.ok(credicoop);
  assert.equal(credicoop.perk, 'Requiere cuenta USD');

  const cash = result.options.find((o) => o.id === 'cash_exchange');
  assert.ok(cash);
  assert.equal(cash.category, 'cash');
  assert.equal(cash.editable, true);

  // Wallet publishing only USD-BRL uses real MEP / usdBrlBid
  const wallbit = result.options.find((o) => o.id === 'wallbit');
  assert.ok(wallbit);
  assert.ok(Math.abs(wallbit.unitRate - 1664.79 / 5.54) < 1e-6);

  // Ualá has no public quote -> honest estimated & editable
  const uala = result.options.find((o) => o.id === 'uala');
  assert.ok(uala);
  assert.equal(uala.status, 'estimated');
  assert.equal(uala.editable, true);
});

test('Options are sorted ascending with exact unitDeltaFromWinner and savings', () => {
  const result = buildComparison(sampleSnapshot, 150, 'AR');

  for (let i = 1; i < result.options.length; i++) {
    assert.ok(
      result.options[i].unitRate >= result.options[i - 1].unitRate,
      `Expected ${result.options[i].id} >= ${result.options[i - 1].id}`,
    );
  }

  assert.equal(result.winner.unitDeltaFromWinner, 0);
  assert.equal(result.winner.deltaFromWinner, 0);

  const belo = result.options.find((o) => o.id === 'belo');
  assert.ok(belo);
  assert.ok(Math.abs(belo.unitDeltaFromWinner - (319.47 - result.winner.unitRate)) < 1e-6);
  assert.ok(Math.abs(belo.deltaFromWinner - (319.47 - result.winner.unitRate) * 150) < 1e-6);
  assert.ok(result.savingsForAmount > 0);
});

test('Manual override promotes wallet to winner and marks status as manual', () => {
  const result = buildComparison(sampleSnapshot, 100, 'AR', { belo: 250 });
  assert.equal(result.winner.id, 'belo');
  assert.equal(result.winner.status, 'manual');
  assert.equal(result.winner.isManualOverride, true);
  assert.equal(result.winner.totalCost, 25000);

  const pixOnly = filterPaymentOptions(result.options, 'pix');
  assert.ok(pixOnly.every((o) => o.category === 'pix_api' || o.category === 'pix_estimated'));
  const cardsOnly = filterPaymentOptions(result.options, 'card_usd');
  assert.ok(cardsOnly.some((o) => o.id === 'real_cocos_card'));
  assert.ok(cardsOnly.some((o) => o.id === 'card_ars'));
  const cashOnly = filterPaymentOptions(result.options, 'cash');
  assert.equal(cashOnly.length, 1);
  assert.equal(cashOnly[0].id, 'cash_exchange');
});

test('Invalid API quotes never produce NaN, undefined, or zero', () => {
  const broken: MarketSnapshot = {
    ...sampleSnapshot,
    dolar: { mep: NaN, tarjeta: 0, oficial: -5, cripto: Infinity },
    criptoya: { belo: NaN, lemoncash: undefined, fiwind: 0 },
    pixQuotes: { belopix: { brlArsAsk: NaN }, cocos: { brlArsAsk: 0 } },
    usdtBrl: 0,
    usdBrl: NaN,
  };
  const result = buildComparison(broken, 50, 'AR');
  assert.ok(result.options.length >= 6);
  for (const opt of result.options) {
    assert.ok(Number.isFinite(opt.unitRate) && opt.unitRate > 0);
    assert.ok(Number.isFinite(opt.totalCost) && opt.totalCost > 0);
  }
});

test('Country selector returns localized currencies and positive rates', () => {
  const uy = buildComparison(sampleSnapshot, 100, 'UY');
  assert.equal(uy.currency, 'UYU');
  assert.ok(uy.winner.unitRate > 5 && uy.winner.unitRate < 15);

  const glUsd = buildComparison(sampleSnapshot, 100, 'GLOBAL', {}, 'USD');
  assert.equal(glUsd.currency, 'USD');
  assert.ok(glUsd.winner.unitRate > 0.1 && glUsd.winner.unitRate < 0.5);

  const glEur = buildComparison(sampleSnapshot, 100, 'GLOBAL', {}, 'EUR');
  assert.equal(glEur.currency, 'EUR');
  assert.ok(glEur.winner.unitRate < glUsd.winner.unitRate);
});

test('Amount sanitizer and time formatters behave predictably', () => {
  assert.equal(sanitizeBrlAmount('150,5'), 150.5);
  assert.equal(sanitizeBrlAmount(-20), 0);
  assert.equal(sanitizeBrlAmount('abc'), 0);

  const base = new Date(2026, 0, 15, 14, 5, 0).getTime();
  assert.equal(formatClockHHMM(base), '14:05');
  assert.equal(formatRelativeTime(base, base + 25_000), 'hace instantes');
  assert.equal(formatRelativeTime(base, base + 3 * 60_000), 'hace 3 min');
  assert.equal(formatRelativeTime(base, base + 2 * 3600_000), 'hace 2 h');
});

test('Vacation greeting and payment method info entries are populated', () => {
  const arConfig = getCountryConfig('AR');
  assert.equal(arConfig.greeting, '¿Qué conviene hoy en tus vacaciones?');

  const arResult = buildComparison(sampleSnapshot, 100, 'AR');
  for (const opt of arResult.options) {
    const info = getPaymentMethodInfo(opt);
    assert.ok(info.summary.length > 20, `Missing summary for ${opt.id}`);
    assert.ok(info.howItWorks.length >= 2, `Missing steps for ${opt.id}`);
    assert.ok(info.currencySource.length > 5, `Missing currencySource for ${opt.id}`);
    assert.ok(info.tip.length > 10, `Missing tip for ${opt.id}`);
  }

  const global66Info = getPaymentMethodInfo(
    arResult.options.find((o) => o.id === 'global66')!,
  );
  assert.match(global66Info.highlights.join(' '), /seguro médico/i);
  assert.ok(global66Info.officialUrl?.startsWith('https://'));

  const glResult = buildComparison(sampleSnapshot, 100, 'GLOBAL');
  for (const opt of glResult.options) {
    const info = getPaymentMethodInfo(opt);
    assert.ok(info.summary.length > 20);
  }
});
