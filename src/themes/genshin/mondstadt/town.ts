import { Shapes, tau, type Point } from './shapes';

const timber = 0x332940,
  trim = 0x795372,
  stone = 0x78799a;
const light = 0x1ffcf71,
  brass = 0xcc9550;

export const mills = [[11, 0], [-15.6, 0]] as const;

export function town() {
  const town = new Shapes();
  const lights: Point[] = [];
  let seed = 67;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function windowAt(x: number, y: number, z: number, w: number, h: number, lit: number) {
    town.box(timber, x, y, z, w + 0.14, h + 0.16, 0.12);
    town.box(lit, x, y, z + 0.07, w, h, 0.04);
    town.box(timber, x, y, z + 0.1, 0.055, h, 0.04);
    town.box(timber, x, y + 0.08, z + 0.1, w, 0.055, 0.04);
    town.box(trim, x, y - h / 2 - 0.07, z + 0.13, w + 0.28, 0.1, 0.25);
    if (lit === light) lights.push([x, y, z + 0.16]);
  }

  function house(x: number, y: number, z: number, w: number, h: number, far: boolean) {
    const wall = [0xabb0cd, 0xb4928c, 0x9395b2, 0xd4bac1][Math.floor(random() * 4)];
    const roof = [0x82425e, 0x593655, 0x77405b, 0x415084][Math.floor(random() * 4)];
    const d = 3.9,
      top = y + h,
      peak = top + w * 0.72,
      r = w / 2;
    town.box(wall, x, y + h / 2, z - d / 2, w, h, d);
    town.face(wall, [x - r, top, z], [x + r, top, z], [x, peak, z]);
    for (const s of [-1, 1]) {
      const edge = x + s * (r + 0.3);
      town.face(
        roof,
        [edge, top - 0.24, z + 0.32],
        [x, peak, z + 0.32],
        [x, peak, z - d],
        [edge, top - 0.24, z - d],
      );
      town.beam(timber, [edge, top - 0.24, z + 0.32], [x, peak, z + 0.32], 0.21, 0.2);
      town.box(timber, x + s * (r - 0.1), y + h / 2, z, w * 0.05, h, 0.23);
      if (!far) {
        town.beam(timber, [x + s * r, top, z + 0.03], [x + s * 0.22, top - 1.6, z + 0.03], 0.12);
        town.box(timber, x + s * r * 0.55, top + w * 0.125, z, 0.11, w * 0.25, 0.2);
        for (let i = 1; i < 9; i++) {
          town.box(
            trim,
            x + ((edge - x) * i) / 9,
            peak + ((top - 0.24 - peak) * i) / 9,
            z - d / 2,
            0.055,
            0.058,
            d + 0.48,
          );
        }
      }
    }
    town.box(timber, x, top, z, w + 0.1, 0.21, 0.23);
    town.box(timber, x, top + 0.34 * w, z, 0.14, 0.68 * w, 0.2);
    town.box(timber, x, y + h * 0.45, z, w + 0.1, 0.25, 0.25);
    town.box(stone, x + w * 0.24, peak - 0.38, z - 2, 0.52, 1.8, 0.55);
    town.box(timber, x + w * 0.24, peak + 0.51, z - 2, 0.7, 0.2, 0.7);
    for (const i of [-1, 0, 1]) {
      const lit = random() > 0.4 ? light : 0x2ffc976;
      if (far) town.box(lit, x + i * w * 0.29, top - 1, z, 0.45, 0.83, 0.08);
      else windowAt(x + i * w * 0.29, top - 1.1, z, 0.57, 1.12, lit);
    }
    if (far) return;
    windowAt(x, top + 0.83, z, 0.48, 0.8, light);
    town.box(timber, x, y + 1, z, 0.95, 2, 0.22);
    town.ball(brass, x + 0.28, y + 0.94, z + 0.15, 0.07);
    for (const s of [-1, 1])
      windowAt(x + s * w * 0.31, y + 1.23, z, 0.75, 1.12, random() > 0.5 ? light : 0x2ffdc95);
    // Scalloped shop awning
    for (let i = 0; i < 9; i++) {
      const left = x - r + (i * w) / 9,
        right = left + w / 9;
      const fabric = i % 2 ? 0xcbb8ae : roof;
      town.face(
        fabric,
        [left, y + 2.6, z],
        [right, y + 2.6, z],
        [right, y + 2.2, z + 0.8],
        [left, y + 2.2, z + 0.8],
      );
      town.box(fabric, (left + right) / 2, y + 2.08, z + 0.8, w / 9, 0.24, 0.05);
    }
  }

  // Mountain ranges, terraced town and cathedral
  for (let i = -16; i <= 16; i++) {
    town.cone(0x253870, i * 6, -5, -60 + random() * 15, 7 + random() * 9, 0, 11 + random() * 8, 7);
    town.cone(0x243b62, i * 5, -3, -35, 7, 0, 7 + random() * 6, 8);
  }
  const farHeight = (z: number) => (z < -8 ? 2.45 : 4.65);
  for (const [z, y] of [
    [-21, 3.8],
    [-14, 2.4],
    [-8, 1.7],
    [-2, 1.25],
  ]) {
    town.box(stone, 0, y / 2 - 0.5, z - 3, 80, y + 1, 6);
    for (let i = -6; i <= 6; i++) {
      if (z === -2 && (i === 1 || i === -3 || i === 2)) continue;
      house(
        i * 5.2 + random() * 0.8,
        y,
        z - random() * 1.25,
        4 + random() * 0.9,
        farHeight(z) + random() * 1.9,
        z < -8,
      );
    }
  }
  function spire(x: number, y: number, z: number, r: number) {
    town.cone(stone, x, 3, z, r, r * 0.93, y - 3, 8);
    for (const k of [y - 3, y - 0.3, y]) town.cone(timber, x, k, z, r * 1.14, r * 1.14, 0.2, 8);
    for (const s of [-1, 0, 1]) town.box(0x1ffe6a3, x + s * r * 0.48, y - 1.7, z + r * 0.92, 0.17, 1.85, 0.08);
    town.cone(0x344c80, x, y, z, r * 1.25, 0.04, r * 4.5, 8);
    town.cone(brass, x, y + r * 4.5, z, 0.1, 0, 1.1);
    town.ball(light, x, y + r * 4.5 + 0.2, z, 0.17);
  }
  town.box(stone, -15, 9, -18, 8, 11, 5);
  town.cone(0x424e7a, -15, 14.5, -18, 5, 0, 5, 6);
  for (const x of [-18, -12]) spire(x, 14, -15.5, 1.04);
  spire(-15, 15, -20, 0.85);
  for (let i = 0; i < 12; i++) {
    const a = (tau * i) / 12;
    town.ball(0x1abeaff, -15 + Math.cos(a) * 1.13, 12.85 + Math.sin(a) * 1.13, -15.42, 0.24, 0.24, 0.14, 8);
  }
  town.ball(light, -15, 12.85, -15.43, 0.67, 0.67, 0.13);

  // Quay masonry, crenellated towers, amber lights reflected in the lake
  town.box(stone, 0, 0.25, 0.55, 68, 2, 2);
  town.box(0xafa6b6, 0, 1.27, 0.55, 68, 0.22, 2.38);
  for (let i = -22; i <= 22; i++) {
    town.box(0x525274, i * 1.5, 0.58, 1.58, 1.44, 0.85, 0.1);
    town.box(stone, i * 1.5, 1.55, 1.56, 1.15, 0.42, 0.4);
    if (i % 3 === 0) {
      town.box(light, i * 1.5, 1.53, 1.79, 0.16, 0.28, 0.1);
      lights.push([i * 1.5, 1.52, 1.91]);
    }
  }

  function lamp(x: number, y: number, z: number, shape = town) {
    shape.cone(timber, x, y, z, 0.095, 0.052, 1.94);
    shape.cone(brass, x, y + 1.65, z, 0.19, 0.25, 0.15, 6);
    shape.cone(0x1ffdf88, x, y + 1.8, z, 0.18, 0.27, 0.54, 6);
    for (const s of [-1, 1])
      shape.beam(timber, [x + s * 0.16, y + 1.8, z + 0.11], [x + s * 0.25, y + 2.34, z + 0.11], 0.042);
    shape.cone(timber, x, y + 2.34, z, 0.38, 0.06, 0.33, 6);
    shape.ball(brass, x, y + 2.71, z, 0.07);
    if (shape === town) lights.push([x, y + 2.06, z + 0.29]);
  }
  // Arched stone causeway
  for (let i = 0; i < 4; i++) {
    const z = 1.5 + i * 4;
    town.box(stone, 4, 1.18, z + 2, 3.8, 0.48, 4);
    town.box(0x524866, 4, 0.46, z, 3.8, 1.44, 0.73);
    for (const side of [-1, 1]) {
      const x = 4 + side * 1.8;
      town.box(stone, x, 1.64, z + 2, 0.28, 0.54, 4);
      town.box(0xc5c3c6, x, 1.94, z + 2, 0.36, 0.12, 4);
      town.box(stone, x, 1.91, z, 0.52, 0.95, 0.52);
      lamp(x, 2.39, z);
      for (let j = 0; j < 12; j++) {
        const a = (tau * j) / 24,
          b = (tau * (j + 1)) / 24;
        const arc = (t: number): Point => [x + side * 0.11, Math.sin(t) * 0.98, z + 2 + Math.cos(t) * 1.65];
        town.face(
          stone,
          arc(a),
          arc(b),
          [x + side * 0.11, 1, z + 2 + Math.cos(b) * 1.65],
          [x + side * 0.11, 1, z + 2 + Math.cos(a) * 1.65],
        );
      }
    }
    for (let j = 0; j < 8; j++) town.box(0x9990a3, 4, 1.43, z + j * 0.5, 3.3, 0.04, 0.47);
  }

  for (const [x, z] of mills) {
    town.cone(stone, x, 1, z, 1.95, 1.25, 8.8, 12);
    town.cone(timber, x, 9.8, z, 1.68, 0, 2.15, 12);
    for (const h of [2, 5.9, 6.25, 9.78]) town.cone(timber, x, h, z, h === 5.9 ? 2.12 : 1.75, 1.63, 0.19, 12);
    for (const s of [-1, 1]) {
      windowAt(x + s * 0.62, 7.65, z + 1.3, 0.42, 1.22, light);
      windowAt(x + s * 0.69, 3.8, z + 1.65, 0.42, 1.22, light);
    }
    for (let j = 0; j < 18; j++) {
      const a = (j * tau) / 18;
      town.box(timber, x + 1.95 * Math.cos(a), 6.36, z + 1.95 * Math.sin(a), 0.08, 0.88, 0.08);
    }
    town.cone(brass, x, 6.76, z, 2, 2, 0.09, 18);
  }
  // Foreground garden and overlook
  town.box(stone, 0, 1, 16.9, 28, 2.4, 1);
  town.box(0xa6a7c7, 0, 2.28, 16.9, 28, 0.2, 1.2);
  const lantern = new Shapes();
  lamp(0, 0, 0, lantern);
  for (let i = 0; i < 95; i++) {
    const x = (random() - 0.5) * 16,
      z = 16 + random() * 2;
    town.ball(random() > 0.5 ? 0x17616a : 0x225472, x, 2.1 + Math.abs(x) * 0.1, z, 0.5, 0.5, 0.6, 6);
    town.ball(
      random() > 0.5 ? 0x19bf1ff : 0x19c9fff,
      x,
      2.63 + Math.abs(x) * 0.1,
      z,
      0.035 + random() * 0.05,
      0.08,
      0.05,
      6,
    );
  }
  for (let i = 0; i < 50; i++) {
    const x = random() * 47 - 23,
      z = -1 - random() * 2,
      h = 1.4 + random() * 3.4;
    town.cone(0x194358, x, 1.3, z, 0.72, 0.04, h, 7);
    town.cone(0x25646a, x, 1.8 + h * 0.2, z, 0.55, 0.01, h * 0.9, 7);
  }
  for (let i = 0; i < 42; i++) {
    const x = random() * 40 - 20,
      z = random() * 0.9;
    if (Math.abs(x - 4) < 2) continue;
    const h = 1 + random() * 1.35;
    town.cone(timber, x, 1.3, z, 0.075, 0.05, h);
    for (let k = 0; k < 6; k++) {
      town.ball(
        k % 2 ? 0x237676 : 0x255569,
        x + random() - 0.5,
        h + 1.23 + random() * 0.72,
        z + random() * 0.5,
        0.42 + random() * 0.35,
        0.46,
        0.54,
        7,
      );
    }
  }
  return { town, lights, lantern };
}

export function sails() {
  const rotor = new Shapes();
  for (let i = 0; i < 4; i++) {
    const a = (i * tau) / 4;
    const at = (u: number, v: number, z = 0): Point => [
      u * Math.cos(a) - v * Math.sin(a),
      u * Math.sin(a) + v * Math.cos(a),
      z,
    ];
    rotor.face(0xc3b89e, at(0.83, 0.04), at(3.64, 0.04), at(3.64, 0.89), at(1.05, 0.34));
    rotor.beam(0x4c3541, at(0, 0, 0.05), at(3.8, 0, 0.05), 0.13);
    rotor.beam(0x6d4e4c, at(0.83, 0.32, 0.05), at(3.8, 0.92, 0.05), 0.07);
    for (let j = 1; j <= 6; j++) rotor.beam(timber, at(j * 0.6, 0, 0.05), at(j * 0.6, 0.2 + j * 0.12, 0.05), 0.04);
  }
  rotor.ball(brass, 0, 0, 0.06, 0.29);
  return rotor;
}
