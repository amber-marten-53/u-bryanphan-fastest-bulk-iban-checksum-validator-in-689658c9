import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const names = readdirSync(inDir);
let name = names[0];
for (let k = 0; k < names.length; k++) if (names[k].endsWith('.in')) { name = names[k]; break; }
const id = name.endsWith('.in') ? name.slice(0, -3) : name;
const data = readFileSync(inDir + '/' + name);

const TOK = new Uint8Array(256).fill(255);
for (let d = 0; d < 10; d++) TOK[48 + d] = d;
for (let k = 0; k < 26; k++) { TOK[65 + k] = 10 + k; TOK[97 + k] = 10 + k; }
const UPD = new Uint16Array(97 * 64);
for (let r = 0; r < 97; r++) {
  for (let v = 0; v < 10; v++) UPD[(r << 6) | v] = ((r * 10 + v) % 97) << 6;
  for (let v = 10; v < 36; v++) UPD[(r << 6) | v] = ((r * 100 + v) % 97) << 6;
}
const XX = Buffer.from('XX INVALID\n');
const INV = Buffer.from(' INVALID\n');
const VAL = Buffer.from(' VALID\n');

function solve(data, n, TOK, UPD, out) {
  let o = 0;
  let pos = 0;
  while (pos < n) {
    let i = pos;
    while (i < n && data[i] === 32) i++;
    if (i >= n) { out.set(XX, o); o += 11; break; }
    let c = data[i];
    if (c === 10) { out.set(XX, o); o += 11; pos = i + 1; continue; }
    let t = TOK[c];
    if (t < 10 || t > 35) {
      i++;
      while (i < n && data[i] !== 10) i++;
      out.set(XX, o); o += 11;
      pos = i < n ? i + 1 : n;
      continue;
    }
    const l1 = c >= 97 ? c - 32 : c;
    const v1 = l1 - 55;
    i++;
    while (i < n && data[i] === 32) i++;
    if (i >= n) { out.set(XX, o); o += 11; break; }
    c = data[i];
    if (c === 10) { out.set(XX, o); o += 11; pos = i + 1; continue; }
    t = TOK[c];
    if (t < 10 || t > 35) {
      i++;
      while (i < n && data[i] !== 10) i++;
      out.set(XX, o); o += 11;
      pos = i < n ? i + 1 : n;
      continue;
    }
    const l2 = c >= 97 ? c - 32 : c;
    const v2 = l2 - 55;
    i++;
    while (i < n && data[i] === 32) i++;
    if (i >= n) { out[o] = l1; out[o + 1] = l2; out.set(INV, o + 2); o += 11; break; }
    c = data[i];
    if (c === 10) { out[o] = l1; out[o + 1] = l2; out.set(INV, o + 2); o += 11; pos = i + 1; continue; }
    if (c < 48 || c > 57) {
      i++;
      while (i < n && data[i] !== 10) i++;
      out[o] = l1; out[o + 1] = l2; out.set(INV, o + 2); o += 11;
      pos = i < n ? i + 1 : n;
      continue;
    }
    const d3 = c - 48;
    i++;
    while (i < n && data[i] === 32) i++;
    if (i >= n) { out[o] = l1; out[o + 1] = l2; out.set(INV, o + 2); o += 11; break; }
    c = data[i];
    if (c === 10) { out[o] = l1; out[o + 1] = l2; out.set(INV, o + 2); o += 11; pos = i + 1; continue; }
    if (c < 48 || c > 57) {
      i++;
      while (i < n && data[i] !== 10) i++;
      out[o] = l1; out[o + 1] = l2; out.set(INV, o + 2); o += 11;
      pos = i < n ? i + 1 : n;
      continue;
    }
    const d4 = c - 48;
    i++;
    let len = 4;
    let r = 0;
    let bad = false;
    while (i < n) {
      c = data[i++];
      if (c === 32) continue;
      if (c === 10) break;
      t = TOK[c];
      if (t < 36) {
        len++;
        r = UPD[r | t];
      } else { bad = true; break; }
    }
    if (bad) {
      while (i < n && data[i] !== 10) i++;
      out[o] = l1; out[o + 1] = l2; out.set(INV, o + 2); o += 11;
      pos = i < n ? i + 1 : n;
      continue;
    }
    if (len < 15 || len > 34) {
      out[o] = l1; out[o + 1] = l2; out.set(INV, o + 2); o += 11;
      pos = i;
      continue;
    }
    r = UPD[r | v1];
    r = UPD[r | v2];
    r = UPD[r | d3];
    r = UPD[r | d4];
    out[o] = l1; out[o + 1] = l2;
    if (r === 64) { out.set(VAL, o + 2); o += 9; }
    else { out.set(INV, o + 2); o += 11; }
    pos = i;
  }
  return o;
}
const out = Buffer.allocUnsafe(Math.max(data.length * 11, 2048) + 16);
const warm = Buffer.from('GB82WEST12345698765432\ngb82west12345698765432\nGB82 WEST 1234 5698 7654 32 \nGB82WEST12345698765433\nGB82WEST123456987\nGB82WEST1234569876543212345678901234\nGB82WEST12345698!765432\n\n   \nA\n1A\nAB\nABX\nAB1\nAB1X\nAB12\n');
solve(warm, warm.length, TOK, UPD, out);
solve(Buffer.from('AB'), 2, TOK, UPD, out);
solve(Buffer.from('AB1'), 3, TOK, UPD, out);
solve(Buffer.from('   '), 3, TOK, UPD, out);
const o = solve(data, data.length, TOK, UPD, out);
writeFileSync(outDir + '/' + id + '.out', out.subarray(0, o));
