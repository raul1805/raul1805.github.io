import assert from 'node:assert/strict';
import { test } from 'node:test';
import sharp from 'sharp';
import { hiddenData } from '../../scripts/check-photos.mjs';

const picture = () => sharp({ create: { width: 64, height: 48, channels: 3, background: '#a63' } });
const place = { IFD0: { Copyright: 'made up' }, IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '44/1 0/1 0/1' } };

for (const format of ['jpeg', 'png', 'webp']) {
  test(`${format}: a clean picture passes, also with a colour profile`, async () => {
    assert.equal(hiddenData(await picture().toFormat(format).toBuffer()), undefined);
    assert.equal(hiddenData(await picture().withIccProfile('p3').toFormat(format).toBuffer()), undefined);
  });
  test(`${format}: a place, or data after the end, is refused`, async () => {
    assert.match(hiddenData(await picture().withExif(place).toFormat(format).toBuffer()), /hidden data \((Exif|eXIf|EXIF)/);
    assert.match(hiddenData(await picture().withXmp('<x:xmpmeta xmlns:x="adobe:ns:meta/"/>').toFormat(format).toBuffer()), /hidden data/);
    assert.match(hiddenData(Buffer.concat([await picture().toFormat(format).toBuffer(), Buffer.from('secret')])), /after the end/);
  });
  test(`${format}: a cut file is refused`, async () => {
    const whole = await picture().toFormat(format).toBuffer();
    assert.match(hiddenData(whole.subarray(0, whole.length - 20)), /damaged/);
  });
}

test('a progressive JPEG with several scans passes', async () => {
  const noise = sharp({ create: { width: 200, height: 200, channels: 3, noise: { type: 'gaussian', mean: 128, sigma: 40 } } });
  assert.equal(hiddenData(await noise.jpeg({ progressive: true }).toBuffer()), undefined);
});

test('other files are refused', () => {
  assert.match(hiddenData(Buffer.from('GIF89a')), /not a JPEG/);
  assert.match(hiddenData(Buffer.alloc(0)), /not a JPEG/);
});
