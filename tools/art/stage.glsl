// O saguão à noite. Cada camada sai em uma imagem; a luz sempre considera a cena toda.
uniform int uGroup;      // 0 parede, 1 chão, 2 em diante: móveis de layout.ts
uniform vec2 uOrigin;    // canto superior esquerdo do recorte, na tela
uniform float uNear;

const float WALL = 150.0, DEPTH = 176.0;
const float M_WALL = 1.0, M_FLOOR = 2.0, M_WOOD = 3.0, M_BRASS = 4.0, M_STEEL = 5.0, M_CLOTH = 6.0,
  M_LEAF = 7.0, M_POT = 8.0, M_CARD = 9.0, M_SHADE = 10.0, M_SCREEN = 11.0, M_PAPER = 12.0, M_EXIT = 13.0,
  M_DARK = 14.0, M_CORK = 15.0, M_FRAME = 16.0, M_WATER = 17.0, M_RED = 18.0, M_BLUE = 19.0, M_TAPE = 20.0,
  M_GREEN = 21.0, M_PENDANT = 22.0, M_DOOR = 23.0, M_CLOCK = 24.0, M_TOP = 25.0, M_BOOK = 26.0;

// Abajur e luminárias não fazem sombra da própria luz.
bool casting = false;

bool windowAt(vec2 q) {
  for (int i = 0; i < 3; i++) if (abs(q.x - (150.0 + 68.0 * float(i))) < 27.0 && q.y > 46.0 && q.y < 128.0) return true;
  return abs(q.x - 60.0) < 29.0 && q.y < 92.0 && q.y > 3.0;
}
float windowFrame(vec3 p) {
  float d = 1e3;
  for (int i = 0; i < 3; i++) {
    vec3 q = p - vec3(150.0 + 68.0 * float(i), 87.0, 0.0);
    float o = max(max(abs(q.x) - 30.0, abs(q.y) - 44.0), -max(abs(q.x) - 26.5, abs(q.y) - 40.5));
    o = min(o, max(min(abs(q.x) - 1.2, abs(q.y - 12.0) - 1.2), max(abs(q.x) - 28.0, abs(q.y) - 42.0)));
    d = min(d, max(o, abs(q.z) - 2.5));
    d = min(d, box(q - vec3(0.0, -45.0, 4.0), vec3(33.0, 1.8, 6.0)));
  }
  vec3 q = p - vec3(60.0, 47.0, 0.0);
  float o = max(max(abs(q.x) - 33.0, abs(q.y) - 49.0), -max(abs(q.x) - 28.5, abs(q.y + 1.0) - 44.0));
  o = min(o, max(min(abs(q.x) - 2.0, abs(q.y + 10.0) - 1.4), max(abs(q.x) - 30.0, abs(q.y) - 45.0)));
  return min(d, max(o, abs(q.z) - 3.0));
}
vec2 room(vec3 p) {
  vec2 r = vec2(p.y, M_FLOOR);
  float wall = p.z;
  // Vão do elevador e da escada.
  wall = max(wall, -box(p - vec3(680.0, 38.0, 0.0), vec3(26.0, 40.0, 40.0)));
  wall = max(wall, -box(p - vec3(796.0, 42.0, 0.0), vec3(21.0, 44.0, 6.0)));
  r = pick(r, wall, M_WALL);
  r = pick(r, windowFrame(p), M_FRAME);
  if (p.z < 14.0) {
    r = pick(r, box(p - vec3(480.0, 4.0, 1.0), vec3(500.0, 4.0, 1.6)) , M_WOOD);
    // Lambris, régua e pilastras.
    float gap = min(min(max(abs(p.x - 60.0) - 34.0, p.y - 98.0), max(abs(p.x - 680.0) - 32.0, p.y - 90.0)), max(abs(p.x - 796.0) - 26.0, p.y - 92.0));
    r = pick(r, max(box(p - vec3(480.0, 37.0, 0.5), vec3(500.0, 1.6, 2.6)), -gap), M_WOOD);
    float px = abs(p.x - 480.0);
    for (int i = 0; i < 5; i++) {
      float x = i == 0 ? 104.0 : i == 1 ? 322.0 : i == 2 ? 538.0 : i == 3 ? 626.0 : 852.0;
      r = pick(r, rbox(p - vec3(x, 75.0, 0.0), vec3(6.0, 80.0, 4.0), 1.0), M_WALL);
      r = pick(r, box(p - vec3(x, 138.0, 0.0), vec3(9.0, 3.0, 6.5)), M_WOOD);
    }
    r = pick(r, box(p - vec3(480.0, 146.0, 0.0), vec3(500.0, 4.0, 5.0)), M_WOOD);
    // Escaninhos e relógio atrás do balcão.
    vec3 q = p - vec3(400.0, 84.0, 0.0);
    float shelf = box(q, vec3(46.0, 25.0, 6.0));
    vec2 cell = vec2(mod(q.x + 46.0, 11.5) - 5.75, mod(q.y + 25.0, 12.5) - 6.25);
    shelf = max(shelf, -max(max(abs(cell.x) - 4.7, abs(cell.y) - 5.2), abs(q.z - 6.0) - 5.0));
    r = pick(r, shelf, M_WOOD);
    vec2 id = floor(vec2((q.x + 46.0) / 11.5, (q.y + 25.0) / 12.5));
    if (abs(q.x) < 45.0 && abs(q.y) < 24.0 && hash(id) > 0.45)
      r = pick(r, box(vec3(cell.x, cell.y + 3.4 - 1.5 * hash(id + 3.0), q.z - 3.0), vec3(3.6, 1.6, 2.0)) , hash(id + 9.0) > 0.7 ? M_RED : M_PAPER);
    r = pick(r, cyl((p - vec3(400.0, 125.0, 3.0)).xzy, 10.0, 2.0), M_CLOCK);
    // Quadro de avisos.
    q = p - vec3(582.0, 72.0, 0.0);
    r = pick(r, max(box(q, vec3(27.0, 21.0, 3.0)), -box(q - vec3(0, 0, 3.0), vec3(24.5, 18.5, 1.6))), M_WOOD);
    r = pick(r, box(q, vec3(25.0, 19.0, 1.6)), M_CORK);
    r = pick(r, box(q - vec3(-12.0, 3.0, 2.0), vec3(8.0, 11.0, 0.5)), M_PAPER);
    r = pick(r, box(q - vec3(5.0, 8.0, 2.0), vec3(6.0, 5.0, 0.5)), M_TAPE);
    r = pick(r, box(q - vec3(15.0, -4.0, 2.0), vec3(6.0, 8.0, 0.5)), M_PAPER);
    r = pick(r, box(q - vec3(4.0, -9.0, 2.0), vec3(4.0, 5.0, 0.5)), M_RED);
    // Moldura do elevador, visor e botões.
    q = p - vec3(680.0, 40.0, 0.0);
    r = pick(r, max(box(q - vec3(0.0, 1.0, 1.0), vec3(31.0, 44.0, 3.5)), -box(q - vec3(0.0, -2.0, 0.0), vec3(26.0, 40.0, 9.0))), M_BRASS);
    r = pick(r, rbox(q - vec3(0.0, 54.0, 2.0), vec3(15.0, 5.5, 2.5), 1.0), M_DARK);
    r = pick(r, rbox(q - vec3(38.0, 2.0, 1.0), vec3(3.0, 7.0, 1.6), 0.8), M_STEEL);
    // Escada: porta de aço e placa verde.
    q = p - vec3(796.0, 42.0, 0.0);
    r = pick(r, max(box(q - vec3(0.0, 1.0, 1.0), vec3(25.0, 47.0, 2.6)), -box(q - vec3(0.0, -2.0, 0.0), vec3(21.0, 46.0, 9.0))), M_STEEL);
    r = pick(r, max(box(q - vec3(0.0, -1.0, -3.0), vec3(21.0, 43.0, 1.5)), -box(q - vec3(7.0, 22.0, -2.0), vec3(6.0, 10.0, 3.0))), M_DOOR);
    r = pick(r, box(q - vec3(-1.0, -2.0, 0.0), vec3(15.0, 1.2, 1.6)), M_BRASS);
    r = pick(r, rbox(q - vec3(0.0, 58.0, 3.0), vec3(17.0, 6.5, 3.0), 1.0), M_EXIT);
    // Radiadores e quadros.
    for (int i = 0; i < 2; i++) {
      q = p - vec3(150.0 + 136.0 * float(i), 20.0, 3.0);
      r = pick(r, max(box(q, vec3(24.0, 12.0, 3.0)), -(abs(mod(q.x, 6.0) - 3.0) - 0.7 + step(q.z, 0.5) * 9.0)), M_STEEL);
    }
    r = pick(r, box(p - vec3(886.0, 84.0, 1.0), vec3(16.0, 20.0, 1.8)), M_BRASS);
    r = pick(r, box(p - vec3(886.0, 84.0, 1.6), vec3(13.0, 17.0, 1.8)), M_BLUE);
  }
  // Fundo do elevador.
  r = pick(r, -(box(p - vec3(680.0, 37.0, -18.0), vec3(27.0, 41.0, 20.0))) + step(0.5, p.z) * 1e3 + (abs(p.x - 680.0) > 27.0 || p.y > 78.0 ? 1e3 : 0.0), M_STEEL);
  return r;
}
vec2 pendant(vec3 p) {
  vec2 r = vec2(1e3, 0.0);
  for (int i = 0; i < 3; i++) {
    vec3 q = p - vec3(i == 0 ? 262.0 : i == 1 ? 610.0 : 842.0, 122.0, 48.0);
    r = pick(r, max(cone(q, 11.0, 3.0, 4.5), -cone(q + vec3(0.0, 1.5, 0.0), 10.0, 2.0, 4.5)), M_PENDANT);
    r = pick(r, length(q + vec3(0.0, 1.5, 0.0)) - 3.0, M_SHADE);
    r = pick(r, cyl(q - vec3(0.0, 24.0, 0.0), 0.7, 20.0), M_DARK);
  }
  return r;
}
vec2 sofa(vec3 p) {
  vec2 r = vec2(1e3, 0.0);
  vec3 q = p - vec3(206.0, 0.0, 34.0);
  r = pick(r, rbox(q - vec3(0.0, 11.0, 2.0), vec3(42.0, 6.0, 14.0), 3.0), M_CLOTH);
  r = pick(r, smin(rbox(q - vec3(-20.0, 18.0, 4.0), vec3(19.5, 3.6, 13.0), 2.5), rbox(q - vec3(20.0, 18.0, 4.0), vec3(19.5, 3.6, 13.0), 2.5), 0.6), M_CLOTH);
  vec3 b = q - vec3(0.0, 25.0, -9.0);
  b.yz = rot(-0.18) * b.yz;
  r = pick(r, min(rbox(b - vec3(-20.0, 0.0, 0.0), vec3(20.0, 11.0, 4.0), 3.0), rbox(b - vec3(20.0, 0.0, 0.0), vec3(20.0, 11.0, 4.0), 3.0)), M_CLOTH);
  r = pick(r, rbox(vec3(abs(q.x) - 44.0, q.y - 15.0, q.z - 2.0), vec3(5.0, 10.5, 15.0), 3.5), M_CLOTH);
  r = pick(r, cyl(vec3(abs(q.x) - 40.0, q.y - 2.0, abs(q.z - 2.0) - 11.0), 1.6, 3.0), M_WOOD);
  vec3 c = q - vec3(27.0, 26.0, 4.0);
  c.xy = rot(0.5) * c.xy;
  r = pick(r, rbox(c, vec3(7.0, 7.0, 2.6), 2.4), M_TAPE);
  // Mesinha com revista e xícara.
  q = p - vec3(277.0, 0.0, 40.0);
  r = pick(r, cyl(q - vec3(0.0, 17.0, 0.0), 14.0, 1.2), M_TOP);
  r = pick(r, min(cyl(q - vec3(0.0, 8.0, 0.0), 1.6, 8.0), cyl(q - vec3(0.0, 1.0, 0.0), 8.0, 1.0)), M_BRASS);
  c = q - vec3(-3.0, 18.8, 2.0);
  c.xz = rot(0.4) * c.xz;
  r = pick(r, box(c, vec3(5.0, 0.6, 3.6)), M_RED);
  r = pick(r, cyl(q - vec3(7.0, 20.5, 0.0), 2.4, 2.2), M_PAPER);
  return r;
}
vec2 desk(vec3 p) {
  vec2 r = vec2(1e3, 0.0);
  vec3 q = p - vec3(400.0, 0.0, 54.0);
  float front = rbox(q - vec3(0.0, 16.0, 0.0), vec3(68.0, 16.0, 13.0), 1.0);
  // Painéis em relevo.
  float cx = mod(q.x + 68.0, 27.2) - 13.6;
  front = max(front, -max(box(vec3(cx, q.y - 16.0, q.z - 13.0), vec3(10.0, 9.5, 1.2)), abs(q.x) - 67.0));
  r = pick(r, front, M_WOOD);
  r = pick(r, box(q - vec3(0.0, 2.0, 0.0), vec3(69.0, 2.0, 14.0)), M_DARK);
  r = pick(r, rbox(q - vec3(0.0, 34.0, 0.0), vec3(73.0, 1.8, 17.0), 1.0), M_TOP);
  r = pick(r, box(q - vec3(0.0, 31.2, 13.5), vec3(69.0, 0.7, 1.0)), M_BRASS);
  // Computador, de costas para nós.
  vec3 c = q - vec3(-42.0, 46.5, -4.0);
  c.xz = rot(0.35) * c.xz;
  r = pick(r, rbox(c, vec3(13.0, 8.6, 1.4), 1.0), M_DARK);
  r = pick(r, box(c + vec3(0.0, 0.0, 1.3), vec3(12.0, 7.6, 0.4)), M_SCREEN);
  r = pick(r, min(box(c - vec3(0.0, -9.5, 0.0), vec3(1.4, 3.0, 1.0)), box(c - vec3(0.0, -11.0, 0.0), vec3(6.0, 0.7, 4.0))), M_DARK);
  // Livro aberto e caneta.
  c = q - vec3(-7.0, 36.6, 3.0);
  c.xz = rot(-0.12) * c.xz;
  r = pick(r, box(c, vec3(11.0, 0.7, 7.0)), M_RED);
  r = pick(r, max(box(c - vec3(0.0, 1.1, 0.0), vec3(10.0, 0.9 , 6.2)), -(abs(c.x) - 0.35)), M_BOOK);
  r = pick(r, cap(q, vec3(10.0, 37.0, 6.0), vec3(16.0, 37.0, 1.0), 0.7, 0.7), M_BLUE);
  // Campainha e abajur.
  r = pick(r, max(length(q - vec3(24.0, 36.0, 7.0)) - 3.4, 36.0 - q.y), M_BRASS);
  c = q - vec3(47.0, 36.0, 0.0);
  if (casting) return r;
  r = pick(r, min(cyl(c - vec3(0.0, 0.7, 0.0), 6.0, 0.8), cyl(c - vec3(0.0, 8.0, 0.0), 1.0, 8.0)), M_BRASS);
  r = pick(r, cone(c - vec3(0.0, 19.0, 0.0), 10.5, 6.0, 5.5), M_SHADE);
  // Plaquinha.
  r = pick(r, box(q - vec3(22.0, 26.0, 14.0), vec3(0.1)), M_BRASS);
  return r;
}
vec2 cooler(vec3 p) {
  vec3 q = p - vec3(738.0, 0.0, 12.0);
  vec2 r = vec2(rbox(q - vec3(0.0, 17.0, 0.0), vec3(8.5, 17.0, 8.0), 1.5), M_PAPER);
  r = pick(r, box(q - vec3(0.0, 24.0, 8.0), vec3(5.5, 5.0, 1.0)), M_DARK);
  r = pick(r, box(vec3(abs(q.x) - 2.6, q.y - 27.0, q.z - 9.0), vec3(1.0, 1.4, 1.4)), q.x < 0.0 ? M_BLUE : M_RED);
  r = pick(r, min(rbox(q - vec3(0.0, 45.0, 0.0), vec3(7.4, 8.5, 7.4), 4.0), cyl(q - vec3(0.0, 36.0, 0.0), 3.5, 2.5)), M_WATER);
  return r;
}
vec2 plant(vec3 p) {
  vec3 q = p - vec3(902.0, 0.0, 30.0);
  vec2 r = vec2(max(cone(q - vec3(0.0, 9.0, 0.0), 8.0, 11.5, 9.0), -cone(q - vec3(0.0, 12.0, 0.0), 6.0, 9.5, 8.0)), M_POT);
  r = pick(r, cyl(q - vec3(0.0, 14.5, 0.0), 9.0, 1.0), M_DARK);
  for (int i = 0; i < 11; i++) {
    float a = float(i) * 2.4, up = 30.0 + 26.0 * hash(vec2(float(i), 1.0)), out_ = 11.0 + 13.0 * hash(vec2(float(i), 2.0));
    vec3 tip = vec3(cos(a) * out_, 14.0 + up, sin(a) * out_ * 0.8), mid = vec3(tip.x * 0.35, 14.0 + up * 0.72, tip.z * 0.35);
    r = pick(r, cap(q, vec3(0.0, 14.0, 0.0), mid, 0.8, 0.6), M_LEAF);
    vec3 c = q - mix(mid, tip, 0.7);
    vec3 d = normalize(tip - mid);
    float along = dot(c, d);
    float side = length(c - d * along);
    r = pick(r, (length(vec2(along * 0.42, side)) - 4.4 + 0.10 * abs(along)) * 0.6, M_LEAF);
  }
  return r;
}
vec2 parcel(vec3 p) {
  vec3 q = p - vec3(505.0, 9.0, 60.0);
  q.xz = rot(0.22) * q.xz;
  vec2 r = vec2(rbox(q, vec3(12.0, 9.0, 9.0), 0.6), M_CARD);
  r = pick(r, box(q, vec3(2.0, 9.2, 9.2)), M_TAPE);
  r = pick(r, box(q - vec3(6.5, 9.0, 1.0), vec3(3.4, 0.6, 2.6)), M_PAPER);
  return r;
}
vec2 cart(vec3 p) {
  vec3 q = p - vec3(838.0, 0.0, 60.0);
  vec2 r = vec2(rbox(q - vec3(0.0, 8.0, 0.0), vec3(18.0, 1.6, 9.0), 0.8), M_BLUE);
  r = pick(r, rbox(q - vec3(0.0, 24.0, 0.0), vec3(18.0, 1.4, 9.0), 0.8), M_BLUE);
  r = pick(r, box(vec3(abs(q.x) - 17.0, q.y - 20.0, abs(q.z) - 8.0), vec3(0.8, 14.0, 0.8)), M_STEEL);
  r = pick(r, cap(q, vec3(-19.5, 34.0, -8.0), vec3(-19.5, 34.0, 8.0), 1.0, 1.0), M_STEEL);
  r = pick(r, rbox(q - vec3(10.0, 20.0, 1.0), vec3(7.0, 11.0, 7.0), 2.5), M_TAPE);
  r = pick(r, max(cone(q - vec3(-7.0, 14.0, 2.0), 5.0, 6.5, 5.0), -cone(q - vec3(-7.0, 16.0, 2.0), 4.0, 5.6, 5.0)), M_RED);
  r = pick(r, cyl(q - vec3(-10.0, 30.0, 3.0), 2.2, 4.5), M_GREEN);
  r = pick(r, cyl(q - vec3(-4.0, 29.0, 3.0), 2.0, 3.6), M_WATER);
  r = pick(r, cap(q, vec3(15.0, 10.0, -8.0), vec3(20.0, 58.0, -8.0), 0.8, 0.8), M_WOOD);
  r = pick(r, ell(q - vec3(20.2, 58.0, -8.0), vec3(6.0, 3.0, 3.0)), M_PAPER);
  vec3 w = vec3(abs(q.x) - 14.0, q.y - 3.0, abs(q.z) - 7.0);
  r = pick(r, cyl(w.xzy, 3.0, 1.0), M_DARK);
  return r;
}
vec2 doors(vec3 p) {
  vec3 q = p - vec3(680.0, 38.0, -4.0);
  float d = box(q, vec3(26.0, 40.0, 1.4));
  d = max(d, -box(q - vec3(0.0, 0.0, 2.0), vec3(0.5, 40.0, 1.6)));
  d = max(d, -box(vec3(abs(q.x) - 13.0, q.y, q.z - 1.6), vec3(8.0, 31.0, 0.5)));
  return vec2(d, M_STEEL);
}

int only = -1;

vec2 scene(vec3 p) {
  vec2 r = vec2(1e3, 0.0);
  if (only < 2) { r = room(p); vec2 l = casting ? vec2(1e3, 0.0) : pendant(p); if (l.x < r.x) r = l; }
  vec2 h;
#define ADD(id, near, far, f) if (only == id || only < 0) { float gx = max(near - p.x, p.x - far); h = gx > 14.0 ? vec2(gx, 0.0) : f(p); if (h.x < r.x) r = h; }
  ADD(2, 150.0, 298.0, sofa)
  ADD(3, 325.0, 475.0, desk)
  ADD(4, 726.0, 750.0, cooler)
  ADD(5, 874.0, 932.0, plant)
  if (only == 6) { h = parcel(p); if (h.x < r.x) r = h; }
  if (only == 7) { h = cart(p); if (h.x < r.x) r = h; }
  ADD(8, 652.0, 708.0, doors)
  return r;
}
vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.12, -0.12);
  return normalize(e.xyy * scene(p + e.xyy).x + e.yyx * scene(p + e.yyx).x + e.yxy * scene(p + e.yxy).x + e.xxx * scene(p + e.xxx).x);
}
float shadow(vec3 o, vec3 to, float k) {
  vec3 d = to - o;
  float far = length(d), t = 1.2, res = 1.0;
  d /= far;
  casting = true;
  for (int i = 0; i < 40; i++) {
    float h = scene(o + d * t).x;
    res = min(res, k * h / t);
    if (res < 0.01 || t > far - 3.0) break;
    t += clamp(h, 1.2, 22.0);
  }
  casting = false;
  return clamp(res, 0.0, 1.0);
}
float occlusion(vec3 p, vec3 n) {
  float o = 0.0, s = 1.0;
  for (int i = 1; i <= 5; i++) {
    float h = 2.4 * float(i);
    o += (h - scene(p + n * h).x) * s;
    s *= 0.62;
  }
  return clamp(1.0 - 0.085 * o, 0.0, 1.0);
}
vec3 paint(vec3 p, vec3 n, float m) {
  if (m == M_WALL) {
    vec3 c = p.y < 37.0 ? vec3(0.070, 0.085, 0.115) : vec3(0.15, 0.25, 0.27);
    if (p.y < 37.0 && p.y > 9.0) c *= abs(mod(p.x, 24.0) - 12.0) > 10.8 || p.y < 11.0 || p.y > 34.0 ? 0.55 : 1.0;
    else if (p.y > 38.0) {
      // Papel de parede em losangos discretos e manchas de idade.
      vec2 q = abs(fract(vec2(p.x / 16.0, p.y / 22.0)) - 0.5);
      c *= q.x + q.y < 0.13 ? 1.55 : 1.0;
      c *= 0.86 + 0.14 * sin(p.x * 0.021 + 2.0 * sin(p.y * 0.05)) ;
    }
    return c;
  }
  if (m == M_FLOOR) {
    vec2 g = vec2(p.x, p.z) / 30.0;
    vec2 f = abs(fract(g) - 0.5);
    float c = mod(floor(g.x) + floor(g.y), 2.0);
    vec3 col = mix(vec3(0.045, 0.075, 0.13), vec3(0.30, 0.34, 0.38), c) * (0.8 + 0.35 * hash(floor(g)));
    float vein = abs(sin(p.x * 0.11 + 3.0 * sin(p.z * 0.07 + floor(g.x)) ));
    col *= vein < 0.09 ? 0.75 : 1.0;
    if (max(f.x, f.y) > 0.482) col *= 0.45;
    // Capacho da entrada.
    if (abs(p.x - 60.0) < 36.0 && p.z > 14.0 && p.z < 58.0) col = abs(p.x - 60.0) > 33.0 || p.z < 17.0 || p.z > 55.0 ? vec3(0.42, 0.24, 0.03) : vec3(0.16, 0.05, 0.06) * (mod(p.x, 4.0) < 2.0 ? 1.0 : 0.8);
    return col;
  }
  if (m == M_WOOD) return vec3(0.27, 0.115, 0.045) * (0.75 + 0.35 * sin(p.x * 0.9 + 5.0 * sin(p.y * 0.12 + p.z * 0.1)) * 0.5 + 0.12);
  if (m == M_TOP) return vec3(0.50, 0.24, 0.085) * (0.88 + 0.14 * sin(p.z * 1.7 + 2.0 * sin(p.x * 0.07)));
  if (m == M_BRASS) return vec3(0.62, 0.38, 0.10);
  if (m == M_STEEL) return vec3(0.34, 0.41, 0.49);
  if (m == M_CLOTH) return vec3(0.055, 0.17, 0.46);
  if (m == M_LEAF) return vec3(0.055, 0.27, 0.13);
  if (m == M_POT) return vec3(0.50, 0.17, 0.07) * (p.y > 14.0 ? 1.3 : 1.0);
  if (m == M_CARD) return vec3(0.46, 0.27, 0.12);
  if (m == M_TAPE) return vec3(0.80, 0.50, 0.09);
  if (m == M_PAPER) return vec3(0.72, 0.72, 0.66) * (n.z > 0.8 && p.y > 45.0 && mod(p.y, 3.0) < 0.9 && abs(p.x - 582.0) < 30.0 ? 0.45 : 1.0);
  if (m == M_BOOK) return vec3(0.82, 0.78, 0.66) * (n.y > 0.7 && mod(p.z, 2.2) < 0.7 ? 0.6 : 1.0);
  if (m == M_CORK) return vec3(0.40, 0.23, 0.10) * (0.8 + 0.4 * hash(floor(p.xy)));
  if (m == M_FRAME) return vec3(0.30, 0.36, 0.42);
  if (m == M_WATER) return vec3(0.16, 0.42, 0.62);
  if (m == M_RED) return vec3(0.52, 0.06, 0.07);
  if (m == M_BLUE) return vec3(0.05, 0.19, 0.58);
  if (m == M_GREEN) return vec3(0.08, 0.42, 0.18);
  if (m == M_DOOR) return vec3(0.20, 0.27, 0.27);
  if (m == M_PENDANT) return vec3(0.06, 0.16, 0.14);
  if (m == M_CLOCK) {
    vec2 q = p.xy - vec2(400.0, 125.0);
    float hand = min(max(abs(q.x) - 0.7, abs(q.y - 2.5) - 3.5), max(abs(q.y) - 0.7, abs(q.x - 1.8) - 2.4));
    return length(q) > 8.4 ? vec3(0.4, 0.22, 0.06) : hand < 0.0 ? vec3(0.02) : vec3(0.78, 0.74, 0.60);
  }
  return vec3(0.02, 0.025, 0.035);
}
vec3 glow(vec3 p, float m) {
  if (m == M_SHADE) return vec3(3.4, 1.75, 0.45);
  if (m == M_SCREEN) return vec3(0.35, 0.75, 1.3);
  if (m == M_EXIT) {
    vec2 q = p.xy - vec2(796.0, 100.0);
    // E X I T, cinco linhas de cinco pontos por letra.
    int col = int(floor((q.x + 11.5) / 1.0)), row = int(floor((3.5 - q.y) / 1.4));
    bool ink = false;
    if (col >= 0 && col < 23 && row >= 0 && row < 5) {
      int letter = col / 6, c = col - letter * 6;
      if (letter == 0) ink = c == 0 || (c < 4 && row % 2 == 0);
      if (letter == 1) ink = c < 5 && (c == row || c == 4 - row);
      if (letter == 2) ink = c == 2 || (c > 0 && c < 4 && row % 4 == 0);
      if (letter == 3) ink = c == 2 || (row == 0 && c < 5);
    }
    return ink ? vec3(1.5, 2.2, 1.7) : vec3(0.02, 0.62, 0.26);
  }
  if (m == M_DARK && p.y > 88.0 && abs(p.x - 680.0) < 14.0) {
    vec2 q = p.xy - vec2(680.0, 94.0);
    if (abs(q.y) < 3.2 && abs(abs(q.x) - 7.0) < 1.6 ) return vec3(1.6, 0.85, 0.1);
    if (abs(q.y) < 3.2 && abs(q.x) < 1.6) return vec3(0.45, 0.18, 0.02);
  }
  if (m == M_STEEL && length(p.xy - vec2(718.0, 44.0)) < 1.8) return vec3(1.8, 0.9, 0.1);
  return vec3(0.0);
}
vec3 lamp(vec3 p, vec3 n, vec3 at, vec3 color, float reach, bool down) {
  vec3 d = at - p;
  float far = length(d);
  d /= far;
  float k = max(dot(n, d), 0.0) / (1.0 + far * far / (reach * reach));
  if (down) k *= smoothstep(0.42, 0.86, d.y);
  if (k < 0.004) return vec3(0.0);
  return color * k * shadow(p + n * 0.6, at, 9.0);
}
const vec3 MOON = vec3(-0.30, 0.62, -0.72);
vec3 lit(vec3 p, vec3 n, bool full) {
  float ao = full ? occlusion(p, n) : 0.8;
  vec3 l = vec3(0.055, 0.095, 0.17) * (0.6 + 0.4 * n.y) * ao + vec3(0.05, 0.045, 0.07) * ao * max(n.z, 0.0);
  // Luar: entra só pelo vidro.
  vec3 m = normalize(MOON);
  float face = max(dot(n, m), 0.0);
  if (face > 0.0 && p.z > 0.5) {
    vec3 q = p + m * (p.z / -m.z);
    if (windowAt(q.xy)) {
      bool bar = windowFrame(vec3(q.xy, 0.0)) < 0.3;
      if (!bar) l += vec3(0.75, 1.25, 2.3) * face * (full ? shadow(p + n * 0.6, p + m * (p.z / -m.z), 14.0) : 1.0);
    }
  }
  l += lamp(p, n, vec3(447.0, 50.0, 60.0), vec3(5.0, 2.4, 0.65), 32.0, false);
  l += lamp(p, n, vec3(262.0, 117.0, 48.0), vec3(1.7, 1.05, 0.5), 74.0, true);
  l += lamp(p, n, vec3(610.0, 117.0, 48.0), vec3(2.3, 1.45, 0.7), 74.0, true);
  l += lamp(p, n, vec3(842.0, 117.0, 48.0), vec3(1.8, 1.1, 0.52), 74.0, true);
  if (p.z < 14.0)
    for (int i = 0; i < 3; i++) {
      vec2 q = p.xy - vec2(i == 0 ? 262.0 : i == 1 ? 610.0 : 842.0, 112.0);
      // Leque de luz na parede, sem sombra: a própria luminária faria listras.
      l += vec3(0.75, 0.44, 0.19) * max(n.z, 0.0) * ao * smoothstep(1.0, 0.0, abs(q.x) / (14.0 - q.y * 0.55)) * smoothstep(10.0, -14.0, q.y) / (1.0 + q.y * q.y / 3600.0);
    }
  l += lamp(p, n, vec3(796.0, 100.0, 22.0), vec3(0.10, 1.5, 0.62), 34.0, false);
  l += lamp(p, n, vec3(355.0, 50.0, 34.0), vec3(0.35, 0.8, 1.5), 20.0, false);
  if (p.x > 640.0 && p.x < 720.0 && p.z < 1.0) l += vec3(0.62, 0.47, 0.27) * (0.3 + 0.7 * max(n.y, n.z)) * smoothstep(-7.0, -12.0, p.z) * smoothstep(-10.0, 80.0, p.y);
  return l;
}
float march(vec3 ro, vec3 rd, float t, float far, out float m) {
  m = 0.0;
  for (int i = 0; i < 130; i++) {
    vec2 h = scene(ro + rd * t);
    if (h.x < 0.05) { m = h.y; return t; }
    t += h.x * 0.9;
    if (t > far) break;
  }
  return t;
}
void main() {
  vec2 px = vec2(gl_FragCoord.x + uJitter.x, uSize.y - gl_FragCoord.y + uJitter.y) + uOrigin;
  if (uGroup == 1) px.x /= 1.0 + uNear * (px.y - WALL) / SIN / DEPTH;
  vec3 rd = vec3(0.0, -SIN, -COS);
  vec3 ro = vec3(px.x, (WALL - px.y) * COS, (px.y - WALL) * SIN) - rd * 300.0;
  float m, t;
  outColor = vec4(0.0);
  if (uGroup == 1) { t = -ro.y / rd.y; m = M_FLOOR; }
  else {
    only = uGroup;
    t = march(ro, rd, 60.0, 460.0, m);
    if (m == 0.0) return;
  }
  vec3 p = ro + rd * t;
  if (uGroup == 0 && m == M_WALL && p.z > -1.0 && p.z < 1.0 && windowAt(p.xy)) {
    // Vidro: deixa ver a cidade, com um reflexo na diagonal.
    float s = mod(p.x + p.y * 0.6, 46.0);
    outColor = vec4(0.55, 0.72, 1.0, s < 7.0 ? 0.10 : s < 9.0 ? 0.0 : s < 11.0 ? 0.07 : 0.0);
    return;
  }
  only = uGroup == 0 || uGroup == 1 ? 0 : uGroup;
  vec3 n = m == M_FLOOR ? vec3(0, 1, 0) : normalAt(p);
  only = -1;
  // Porta fechada não faz sombra no próprio vão quando ele é desenhado.
  vec3 base = paint(p, n, m);
  vec3 c = base * lit(p, n, true) + glow(p, m);
  bool shiny = m == M_FLOOR || m == M_BRASS || m == M_STEEL || m == M_TOP || m == M_WATER;
  if (shiny) {
    vec3 r = reflect(rd, n);
    float m2, t2 = march(p + n * 0.8, r, 1.0, 190.0, m2);
    if (m2 > 0.0) {
      vec3 q = p + n * 0.8 + r * t2;
      vec3 nq = m2 == M_FLOOR ? vec3(0, 1, 0) : normalAt(q);
      vec3 back = m2 == M_WALL && windowAt(q.xy) ? vec3(0.08, 0.17, 0.42) : paint(q, nq, m2) * lit(q, nq, false) + glow(q, m2);
      c += back * (m == M_FLOOR ? 0.30 * exp(-t2 / 90.0) : 0.35) * (m == M_FLOOR ? vec3(1.0) : base * 2.2);
    }
  }
  outColor = vec4(film(c * 1.15), 1.0);
}
