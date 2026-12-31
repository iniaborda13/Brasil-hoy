import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SITE_URL,
  buildWhatsAppShareMessage,
  buildWhatsAppShareUrl,
  getTabSeoMeta,
} from './share';

test('getTabSeoMeta returns tailored titles and descriptions for cambio, playas, and clima', () => {
  const cambio = getTabSeoMeta('cambio');
  const playas = getTabSeoMeta('playas');
  const clima = getTabSeoMeta('clima');

  assert.equal(cambio.title, 'Brasilhoy | Cotización Real Pix vs Tarjeta en Brasil Hoy.');
  assert.match(playas.title, /Brasilhoy.*Playas Habilitadas/i);
  assert.match(clima.title, /Brasilhoy.*Clima/i);

  for (const meta of [cambio, playas, clima]) {
    assert.ok(meta.description.length >= 110 && meta.description.length <= 170);
  }
});

test('buildWhatsAppShareMessage includes winner details when provided and always appends URL', () => {
  const url = 'https://brasil-hoy.vercel.app/';
  const msg = buildWhatsAppShareMessage({
    tab: 'cambio',
    winnerName: 'Débito en Dólares',
    unitRateLabel: '$ 292,92 ARS',
    url,
  });

  assert.match(msg, /Brasil Hoy/);
  assert.match(msg, /Débito en Dólares/);
  assert.match(msg, /\$ 292,92 ARS/);
  assert.ok(msg.endsWith(url));

  const playasMsg = buildWhatsAppShareMessage({ tab: 'playas', url });
  assert.match(playasMsg, /playas/i);
  assert.ok(playasMsg.endsWith(url));

  const climaMsg = buildWhatsAppShareMessage({ tab: 'clima', url });
  assert.match(climaMsg, /clima/i);
  assert.ok(climaMsg.endsWith(url));
});

test('buildWhatsAppShareUrl returns a properly encoded wa.me link', () => {
  const msg = buildWhatsAppShareMessage({ url: DEFAULT_SITE_URL });
  const waUrl = buildWhatsAppShareUrl(msg);
  assert.ok(waUrl.startsWith('https://wa.me/?text='));
  assert.ok(waUrl.includes(encodeURIComponent(DEFAULT_SITE_URL)));
});
