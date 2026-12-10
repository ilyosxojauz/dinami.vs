import { deflateSync } from 'node:zlib';

const size = 900;
const tau = Math.PI * 2;
const subtract = (a, b) => a.map((value, i) => value - b[i]);
const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);
const unit = vector => vector.map(value => value / Math.hypot(...vector));
const cross = ([a,b,c], [x,y,z]) => [b*z-c*y, c*x-a*z, a*y-b*x];
const turn = (x, y, angle) => [x * Math.cos(angle) - y * Math.sin(angle), x * Math.sin(angle) + y * Math.cos(angle)];

function pngChunk(type, data) {
  const name = Buffer.from(type);
  const out = Buffer.alloc(data.length + 12);
  out.writeUInt32BE(data.length);
  name.copy(out, 4);
  data.copy(out, 8);
  let crc = -1;
  for (const byte of out.subarray(4, -4)) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (-(crc & 1) & 0xedb88320);
  }
  out.writeUInt32BE((~crc) >>> 0, out.length - 4);
  return out;
}

function encodePng(pixels) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 6;
  const stride = size * 4;
  const rows = Buffer.alloc(size * (stride + 1));
  for (let y = 0; y < size; y++) {
    const start = y * (stride + 1);
    rows[start] = 1;
    for (let x = 0; x < stride; x++) {
      const index = y * stride + x;
      rows[start + x + 1] = pixels[index] - (x < 4 ? 0 : pixels[index - 4]);
    }
  }
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', header), pngChunk('IDAT', deflateSync(rows)), pngChunk('IEND', Buffer.alloc(0))
  ]);
}

const schemes = [
  { tilt: -.52, roll: -.63, twists: 3, swell: .21, color: [.13, .40, 1] },
  { tilt: .47, roll: .33, twists: 2, swell: .34, color: [.25, .53, 1] },
  { tilt: -.8, roll: .56, twists: 4, swell: .14, color: [.54, .67, 1] }
];

export function renderArt(index) {
  const { tilt, roll, twists, swell, color } = schemes[index];
  const pixels = Buffer.alloc(size * size * 4);
  const depth = new Float32Array(size * size).fill(-Infinity);
  const rings = 320;
  const sides = 80;
  const lamp = unit([-.45, -.60, .73]);
  function surface(t, s) {
    const twist = twists * t / 2;
    const width = .33 + .08 * Math.cos(t * 3 + .8);
    const radius = 1.05 + swell * Math.cos(3 * t + .5);
    const [across, up] = turn(width * Math.cos(s), .078 * Math.sin(s), twist);
    const x = (radius + across) * Math.cos(t);
    let y = (radius + across) * Math.sin(t);
    let z = up + .27 * Math.sin(3 * t + .5);
    [y, z] = turn(y, z, tilt);
    return [...turn(x, y, roll), z];
  }
  function vertex(t, s) {
    const p = surface(t, s);
    const tangent = subtract(surface(t + .001, s), surface(t - .001, s));
    const across = subtract(surface(t, s + .001), surface(t, s - .001));
    const normal = unit(cross(tangent, across));
    const view = unit([-p[0], -p[1], 5.6 - p[2]]);
    const facing = Math.abs(dot(normal, view));
    const n = dot(normal, view) < 0 ? normal.map(v => -v) : normal;
    const reflection = n.map((v, i) => 2 * facing * v - view[i]);
    const band = (x, center, spread) => Math.exp(-((x - center) ** 2) / spread);
    const reflectionLight = band(reflection[1] + .29 * reflection[0], -.61, .018) * 130
      + band(reflection[0] - .45 * reflection[1], .55, .060) * 61
      + band(reflection[1], .92, .021) * 81;
    const diffuse = 11 + 45 * Math.max(0, dot(n, lamp));
    const edge = 32 * (1 - facing) ** 3;
    const variation = 1 + Math.sin(s * 41 + t * 33) * .045;
    const shade = color.map((channel, i) => Math.min(255, (diffuse + reflectionLight * .7 + edge) * channel * variation + reflectionLight * (i === 0 ? .43 : .49)));
    const scale = 1210 / (5.6 - p[2]);
    return [size / 2 + p[0] * scale, size / 2 + p[1] * scale, p[2], ...shade];
  }

  function triangle(a, b, c) {
    const determinant = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    if (Math.abs(determinant) < .01) return;
    const left = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0])));
    const right = Math.min(size - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
    const top = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1])));
    const bottom = Math.min(size - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
    for (let y = top; y <= bottom; y++) {
      for (let x = left; x <= right; x++) {
        const u = ((b[1] - c[1]) * (x + .5 - c[0]) + (c[0] - b[0]) * (y + .5 - c[1])) / determinant;
        const v = ((c[1] - a[1]) * (x + .5 - c[0]) + (a[0] - c[0]) * (y + .5 - c[1])) / determinant;
        const w = 1 - u - v;
        if (Math.min(u, v, w) < 0) continue;
        const z = u * a[2] + v * b[2] + w * c[2];
        const pixel = y * size + x;
        if (z <= depth[pixel]) continue;
        depth[pixel] = z;
        const offset = 4 * pixel;
        const grain = ((x * 19 + y * 47) % 23 - 11) * .23;
        for (let channel = 0; channel < 3; channel++) {
          const i = channel + 3;
          pixels[offset + channel] = Math.max(0, Math.min(255, u * a[i] + v * b[i] + w * c[i] + grain));
        }
        pixels[offset + 3] = 255;
      }
    }
  }

  let previous = Array.from({length: sides + 1}, (_, s) => vertex(0, s * tau / sides));
  for (let ring = 1; ring <= rings; ring++) {
    const next = Array.from({length: sides + 1}, (_, s) => vertex(ring * tau / rings, s * tau / sides));
    for (let s = 0; s < sides; s++) {
      triangle(previous[s], next[s], previous[s + 1]);
      triangle(next[s], next[s + 1], previous[s + 1]);
    }
    previous = next;
  }
  return encodePng(pixels);
}
