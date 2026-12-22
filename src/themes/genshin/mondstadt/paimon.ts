import { Shapes, tau, type Point } from './shapes';

const porcelain = 0xfff9f1,
  skin = 0xffd9be,
  rose = 0xe99778,
  copper = 0xbe6757;
const midnight = 0x20244c,
  ink = 0x211c38,
  hair = 0xfff9f0,
  gold = 0x1ffc388;

function star(mesh: Shapes, color: number, [x, y, z]: Point, size: number, tilt = 0) {
  const corner = (i: number): Point => {
    const a = tilt + (i * tau) / 8,
      r = i % 2 ? size * 0.35 : size;
    return [x + r * Math.cos(a), y + r * Math.sin(a), z];
  };
  for (let i = 0; i < 8; i++) mesh.face(color, [x, y, z + 0.03], corner(i), corner(i + 1));
}

// Modelled from the supplied Paimon illustration. Local joints are the neck and shoulders.
export function companion() {
  const head = new Shapes(),
    eyes = new Shapes(),
    body = new Shapes(),
    halo = new Shapes();
  head.ball(0xe4dded, 0, 0.43, -0.12, 0.625, 0.645, 0.53, 32);
  head.ball(skin, 0, 0.365, 0.035, 0.536, 0.5, 0.5, 36);
  for (const s of [-1, 1]) {
    const x = 0.215 * s;
    // Layered irises, catchlights and lashes
    eyes.ball(ink, x, 0, 0.5, 0.106, 0.145, 0.045, 20);
    eyes.ball(0xfafafe, x, -0.013, 0.51, 0.096, 0.128, 0.045, 20);
    eyes.ball(0x252044, x, -0.009, 0.533, 0.077, 0.124, 0.045, 20);
    eyes.ball(0x4681bd, x, -0.044, 0.55, 0.067, 0.083, 0.038, 20);
    eyes.ball(0x182043, x, 0.004, 0.575, 0.047, 0.088, 0.022, 16);
    eyes.ball(0x19becff, x, -0.083, 0.585, 0.042, 0.026, 0.008);
    eyes.ball(0x1ffffff, x - 0.031, 0.055, 0.6, 0.03);
    eyes.ball(0x1ffffff, x + 0.035, -0.036, 0.6, 0.012);
    eyes.beam(ink, [x + s * 0.045, 0.098, 0.54], [x + s * 0.134, 0.136, 0.54], 0.029);
    head.ball(0xffad98, s * 0.316, 0.215, 0.414, 0.074, 0.026, 0.025);
    head.beam(0xb98678, [s * 0.14, 0.55, 0.474], [s * 0.28, 0.567, 0.474], 0.021);
    // Locks taper to swept tips on both sides of the jaw
    head.loft(
      hair,
      [
        [s * 0.34, 0.93, 0, 0, 0],
        [s * 0.52, 0.7, 0.035, 0.132, 0.38],
        [s * 0.555, 0.28, 0.05, 0.112, 0.35],
        [s * 0.52, -0.04, 0.08, 0.107, 0.24],
        [s * 0.34, -0.24, 0.23, 0, 0],
      ],
      16,
    );
    head.loft(0xf6eff6, [
      [s * 0.47, 0.65, -0.13, 0.14, 0.24],
      [s * 0.64, 0.22, -0.11, 0.1, 0.23],
      [s * 0.81, 0.18, -0.07, 0, 0],
    ]);
    head.loft(hair, [
      [s * 0.41, 0.69, 0.27, 0.112, 0.16],
      [s * 0.485, 0.33, 0.32, 0.067, 0.116],
      [s * 0.46, 0.055, 0.36, 0.076, 0.06],
      [s * 0.54, -0.061, 0.42, 0, 0],
    ]);
  }
  head.ball(0x963c49, 0, 0.151, 0.492, 0.086, 0.07, 0.022, 16);
  head.ball(0xff9383, 0, 0.128, 0.512, 0.061, 0.041, 0.009);
  head.ball(hair, 0, 0.73, 0.02, 0.608, 0.409, 0.53, 32);
  head.loft(
    hair,
    [
      [-0.17, 1.05, 0.17, 0.22, 0.21],
      [-0.1, 0.84, 0.363, 0.307, 0.221],
      [0.033, 0.682, 0.475, 0.235, 0.123],
      [0.137, 0.57, 0.53, 0.133, 0.05],
      [0.292, 0.515, 0.54, 0, 0],
    ],
    20,
  );
  head.loft(
    hair,
    [
      [-0.26, 0.95, 0.1, 0.2, 0.3],
      [-0.351, 0.72, 0.345, 0.148, 0.17],
      [-0.4, 0.51, 0.4, 0.107, 0.099],
      [-0.503, 0.349, 0.447, 0, 0],
    ],
    16,
  );
  head.loft(
    hair,
    [
      [0.064, 1, 0.153, 0.245, 0.21],
      [0.29, 0.818, 0.355, 0.209, 0.154],
      [0.411, 0.652, 0.41, 0.13, 0.09],
      [0.485, 0.456, 0.445, 0, 0],
    ],
    16,
  );
  head.loft(hair, [
    [0, 1.04, -0.04, 0.11, 0.08],
    [-0.088, 1.225, -0.03, 0.047, 0.04],
    [-0.222, 1.238, 0, 0, 0],
  ]);
  star(head, midnight, [0.384, 0.768, 0.536], 0.176, 0.3);

  // Floating rose-gold circlet
  for (let i = 0; i < 48; i++) {
    const a = (i * tau) / 48,
      b = ((i + 1) * tau) / 48;
    const point = (t: number, r: number, y: number): Point => [r * Math.sin(t), y, r * Math.cos(t)];
    halo.face(rose, point(a, 0.485, 0), point(b, 0.485, 0), point(b, 0.485, 0.068), point(a, 0.485, 0.068));
    halo.face(gold, point(a, 0.485, 0.068), point(b, 0.485, 0.068), point(b, 0.412, 0.068), point(a, 0.412, 0.068));
  }
  star(halo, rose, [0, 0.044, 0.486], 0.21);
  star(halo, gold, [0, 0.044, 0.524], 0.12);
  for (const s of [-1, 1]) star(halo, gold, [s * 0.24, 0.062, 0.436], 0.065);

  body.ball(porcelain, 0, -0.478, 0, 0.33, 0.441, 0.265, 22);
  body.cone(porcelain, 0, -0.783, 0, 0.425, 0.24, 0.355, 16);
  body.cone(rose, 0, -0.796, 0, 0.425, 0.412, 0.052, 16);
  body.ball(midnight, 0, -0.144, 0, 0.375, 0.148, 0.337, 20);
  body.ball(0x313466, 0, -0.22, 0.056, 0.328, 0.109, 0.274, 18);
  star(body, copper, [0, -0.437, 0.277], 0.203);
  star(body, gold, [0, -0.437, 0.31], 0.116);
  for (const s of [-1, 1]) {
    const x = 0.184 * s,
      knee = s === 1 ? 0.06 : 0.22;
    body.loft(porcelain, [
      [x, -0.76, 0, 0.15, 0.142],
      [x, -1.03, knee, 0.106, 0.115],
      [x + s * 0.024, -1.35, knee - 0.095, 0.072, 0.076],
    ]);
    body.cone(rose, x, -0.955, knee, 0.126, 0.17, 0.1);
    body.ball(rose, x + s * 0.024, -1.35, knee - 0.073, 0.1, 0.116, 0.13);
    star(body, gold, [x, -1.185, knee + 0.055], 0.08);
    // Split starry scarf behind the body
    body.loft(midnight, [
      [s * 0.16, -0.134, -0.16, 0.116, 0.061],
      [s * 0.41, -0.49, -0.313, 0.205, 0.048],
      [s * 0.62, -0.69, -0.38, 0.214, 0.042],
      [s * 0.985, -0.58, -0.38, 0, 0],
    ]);
    star(body, 0x1a5dfff, [s * 0.615, -0.553, -0.26], 0.067);
    star(body, gold, [s * 0.72, -0.63, -0.26], 0.024);
  }

  const arm = new Shapes();
  arm.cone(porcelain, 0, -0.49, 0, 0.204, 0.085, 0.51, 16);
  arm.ball(porcelain, 0, -0.062, 0, 0.119, 0.128, 0.12);
  arm.cone(rose, 0, -0.524, 0, 0.205, 0.186, 0.126, 16);
  star(arm, gold, [0, -0.458, 0.211], 0.084);
  arm.ball(skin, 0, -0.58, 0, 0.091, 0.131, 0.066);
  for (let j = 0; j < 4; j++)
    arm.ball(skin, (j - 1.5) * 0.045, -0.681, 0, 0.026, 0.082 - 0.012 * Math.abs(j - 1), 0.027);
  arm.ball(skin, -0.086, -0.586, 0.015, 0.045, 0.073, 0.04);
  return { body, head, eyes, halo, arm };
}
