import { Geometry, type OGLRenderingContext } from 'ogl';

export type Point = [number, number, number];
export const tau = 2 * Math.PI;
// One vertex buffer per moving part. Colours are sRGB, the fourth channel is emission.
export class Shapes {
  private positions: number[] = [];
  private colors: number[] = [];

  face(color: number, a: Point, b: Point, c: Point, d?: Point) {
    const red = ((color >> 16) & 255) / 255,
      green = ((color >> 8) & 255) / 255;
    for (const point of d ? [a, b, c, a, c, d] : [a, b, c]) {
      this.positions.push(...point);
      this.colors.push(red, green, (color & 255) / 255, color >>> 24);
    }
  }

  // Join successive cross sections, including around the closing seam.
  strip(color: number, a: Point[], b: Point[]) {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length;
      this.face(color, a[i], a[j], b[j], b[i]);
    }
  }

  box(color: number, x: number, y: number, z: number, w: number, h: number, d: number, angle = 0) {
    const c = Math.cos(angle),
      s = Math.sin(angle);
    const end = (k: number) =>
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([i, j]): Point => [x + (w * i * c - h * j * s) / 2, y + (w * i * s + h * j * c) / 2, z + (d * k) / 2]);
    const a = end(-1),
      b = end(1);
    this.strip(color, a, b);
    this.face(color, a[0], a[1], a[2], a[3]);
    this.face(color, b[0], b[1], b[2], b[3]);
  }

  beam(color: number, a: Point, b: Point, width: number, depth = width) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1];
    this.box(
      color,
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      a[2],
      Math.hypot(dx, dy),
      width,
      depth,
      Math.atan2(dy, dx),
    );
  }

  // Elliptical sections [x, y, z, radius X, radius Z] along a curved axis.
  loft(color: number, sections: [number, number, number, number, number][], sides = 12) {
    let last: Point[] = [];
    for (const [x, y, z, w, d] of sections) {
      const ring = Array.from({ length: sides }, (_, i): Point => [
        x + w * Math.cos((tau * i) / sides),
        y,
        z + d * Math.sin((tau * i) / sides),
      ]);
      if (last.length) this.strip(color, last, ring);
      last = ring;
    }
  }

  cone(color: number, x: number, y: number, z: number, r: number, top: number, h: number, sides = 10) {
    this.loft(
      color,
      [
        [x, y, z, 0, 0],
        [x, y, z, r, r],
        [x, y + h, z, top, top],
        [x, y + h, z, 0, 0],
      ],
      sides,
    );
  }

  ball(color: number, x: number, y: number, z: number, w: number, h = w, d = w, sides = 12) {
    const steps = Math.ceil(sides / 2);
    this.loft(
      color,
      Array.from({ length: steps + 1 }, (_, i) => {
        const t = (Math.PI * i) / steps;
        return [x, y + h * Math.cos(t), z, w * Math.sin(t), d * Math.sin(t)];
      }),
      sides,
    );
  }

  geometry(gl: OGLRenderingContext) {
    return new Geometry(gl, {
      position: { size: 3, data: new Float32Array(this.positions) },
      tint: { size: 4, data: new Float32Array(this.colors) },
    });
  }
}
