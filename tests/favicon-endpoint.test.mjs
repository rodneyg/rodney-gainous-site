import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const root = new URL('../', import.meta.url);

test('public favicon is a valid transparent ICO for the legacy endpoint', async () => {
  const ico = await readFile(new URL('public/favicon.ico', root));
  assert.equal(ico.readUInt16LE(0), 0, 'reserved field');
  assert.equal(ico.readUInt16LE(2), 1, 'ICO type');
  assert.equal(ico.readUInt16LE(4), 1, 'image count');
  assert.equal(ico[6], 1, 'width');
  assert.equal(ico[7], 1, 'height');
  assert.equal(ico.readUInt16LE(10), 1, 'color planes');
  assert.equal(ico.readUInt16LE(12), 32, 'bits per pixel');
  assert.equal(ico.readUInt32LE(14), 48, 'image byte length');
  assert.equal(ico.readUInt32LE(18), 22, 'image offset');
  assert.equal(ico.readUInt32LE(22), 40, 'DIB header size');
  assert.equal(ico.readInt32LE(26), 1, 'DIB width');
  assert.equal(ico.readInt32LE(30), 2, 'DIB height includes XOR and mask rows');
  assert.equal(ico.readUInt16LE(34), 1, 'DIB color planes');
  assert.equal(ico.readUInt16LE(36), 32, 'DIB bits per pixel');
  assert.ok(ico.subarray(62).every(byte => byte === 0), 'pixel and mask stay transparent');
});
