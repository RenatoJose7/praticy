#version 300 es
// Personagem do Praticy: desenho próprio, feito só de formas matemáticas.
precision highp float;
uniform vec2 uSize;
uniform vec2 uJitter;
uniform vec3 uWindow; // centro e tamanho do recorte, em alturas do quadro
uniform int uPart;
uniform int uTint; // cor do capacete e da engrenagem (amarelo, branco ou azul), ou a roupa

// Cada peça sai em uma imagem; o movimento é feito em CSS (packages/ui).
const int FEET = 0, BODY = 1, TUFT = 2, HAND = 3, BUBBLE = 4, PENCIL = 5, STANDING = 6, LANTERN = 7, CLOTHES = 8, GLASSES = 9, POINTER = 10;
const int OVERALLS = 11, HELMET = 12, MUSTACHE = 13, BOOTS = 14, WRENCH = 15, HAMMER = 16, MUG = 17, GEAR = 18, WEAR = 19, HAT = 20;
// Roupas completas: `uTint` diz qual. WEAR fica embaixo dos olhos e HAT por cima.
const int CHEF = 0, DETECTIVE = 1, ASTRONAUT = 2, PAJAMA = 3, PIRATE = 4, WIZARD = 5, KING = 6, CAIPIRA = 7;
int part;
out vec4 outColor;

const float INK = 1.0, YELLOW = 2.0, DARK_YELLOW = 3.0, WOOD = 5.0, BLUE = 6.0, GLASS = 7.0, WHITE = 8.0, BODY_HOLE = 9.0, DARK_YELLOW_CLOTH = 10.0, BROWN = 11.0, STEEL = 12.0, RED = 13.0, PURPLE = 14.0, STRAW = 15.0, TAN = 16.0, NAVY = 17.0, SKY = 18.0;

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}
float ellipsoid(vec3 p, vec3 r) {
  float k0 = length(p / r), k1 = length(p / (r * r));
  return k0 * (k0 - 1.0) / k1;
}
float roundCone(vec3 p, vec3 a, vec3 b, float r1, float r2) {
  vec3 ba = b - a;
  float l2 = dot(ba, ba), rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1.0 / l2;
  vec3 pa = p - a;
  float y = dot(pa, ba), z = y - l2;
  vec3 q = pa * l2 - ba * y;
  float x2 = dot(q, q), y2 = y * y * l2, z2 = z * z * l2;
  float k = sign(rr) * rr * rr * x2;
  if (sign(z) * a2 * z2 > k) return sqrt(x2 + z2) * il2 - r2;
  if (sign(y) * a2 * y2 < k) return sqrt(x2 + y2) * il2 - r1;
  return (sqrt(x2 * a2 * il2) + y * rr) * il2 - r1;
}
float roundRect(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float triangle(vec2 p, vec2 a, vec2 b, vec2 c) {
  vec2 e0 = b - a, e1 = c - b, e2 = a - c, v0 = p - a, v1 = p - b, v2 = p - c;
  vec2 q0 = v0 - e0 * clamp(dot(v0, e0) / dot(e0, e0), 0.0, 1.0);
  vec2 q1 = v1 - e1 * clamp(dot(v1, e1) / dot(e1, e1), 0.0, 1.0);
  vec2 q2 = v2 - e2 * clamp(dot(v2, e2) / dot(e2, e2), 0.0, 1.0);
  float s = sign(e0.x * e2.y - e0.y * e2.x);
  vec2 d = min(min(vec2(dot(q0, q0), s * (v0.x * e0.y - v0.y * e0.x)),
                   vec2(dot(q1, q1), s * (v1.x * e1.y - v1.y * e1.x))),
               vec2(dot(q2, q2), s * (v2.x * e2.y - v2.y * e2.x)));
  return -sqrt(d.x) * sign(d.y);
}

vec3 bodySpace(vec3 p) {
  return p - vec3(0.0, 1.62, 0.0);
}
vec3 bubbleSpace(vec3 p) {
  p -= vec3(0.02, 1.02, 0.92);
  p.xy = rot(-0.13) * p.xy;
  p.yz = rot(-0.10) * p.yz;
  return p;
}
vec3 pencilSpace(vec3 p) {
  p -= vec3(-1.12, 1.25, 0.62);
  p.xy = rot(0.20) * p.xy;
  return p;
}
vec2 add(vec2 a, float d, float m) { return d < a.x ? vec2(d, m) : a; }

float bodyShape(vec3 b) {
  float body = ellipsoid(b - vec3(0.0, -0.16, 0.0), vec3(0.95, 0.88, 0.76));
  return smin(body, ellipsoid(b - vec3(0.0, 0.34, 0.0), vec3(0.86, 0.74, 0.71)), 0.30);
}
float capsule(vec3 p, vec3 a, vec3 b, float r) {
  vec3 pa = p - a, ba = b - a;
  return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)) - r;
}
/** Paletó aberto em V, com lapela, por cima da camisa. */
vec2 coat(vec3 p, vec2 r, float cloth) {
  float skin = bodyShape(bodySpace(p));
  float x = abs(p.x);
  // O decote em V só existe na frente.
  float open = p.z > 0.0 ? (x - max(p.y - 0.80, 0.0) * 0.50) * 0.85 : 1.0;
  float collarLine = p.y - 1.44 - 0.10 * smoothstep(0.1, 0.8, x);
  float shirt = max(abs(skin - 0.02) - 0.02, p.y - 1.50);
  if (p.z > 0.0) r = add(r, shirt, WHITE);
  float jacket = max(max(abs(skin - 0.045) - 0.035, collarLine), -open);
  r = add(r, jacket, cloth);
  // Lapela: uma segunda camada, mais grossa, ao lado do decote.
  float lapel = max(max(max(abs(skin - 0.085) - 0.03, collarLine - 0.01), -open),
                    open - 0.17 * smoothstep(0.82, 1.15, p.y));
  return p.z > 0.0 ? add(r, lapel, cloth) : r;
}
/** Paletó, camisa e gravata-borboleta, por cima do corpo. */
vec2 clothes(vec3 p, vec2 r) {
  float skin = bodyShape(bodySpace(p));
  r = coat(p, r, BLUE);
  vec3 q = p - vec3(0.0, 1.43, 0.83);
  float wing = abs(q.x);
  float bow = max(abs(q.y) - 0.035 - wing * 0.42, max(abs(q.z + wing * 0.10) - 0.05, wing - 0.30)) * 0.8 - 0.03;
  r = add(r, bow, YELLOW);
  r = add(r, ellipsoid(q - vec3(0.0, 0.0, 0.05), vec3(0.075, 0.085, 0.07)), DARK_YELLOW_CLOTH);
  for (int i = 0; i < 2; i++) {
    float y = 0.98 - float(i) * 0.20;
    vec3 b = p - vec3(0.13, y, 0.0);
    r = add(r, max(length(b.xy) - 0.045, abs(skin - 0.10) - 0.025), YELLOW);
  }
  return r;
}

float tinted() { return uTint == 0 ? YELLOW : uTint == 1 ? WHITE : BLUE; }

/** Macacão com peitilho, alças e faixa, por cima do corpo. */
vec2 overalls(vec3 p, vec2 r) {
  float skin = bodyShape(bodySpace(p)), x = abs(p.x);
  float cloth = abs(skin - 0.045) - 0.035;
  r = add(r, max(cloth, p.y - 1.10), BLUE);
  if (p.z > 0.0) {
    r = add(r, max(cloth, roundRect(p.xy - vec2(0.0, 1.14), vec2(0.46, 0.32), 0.10)), BLUE);
    r = add(r, max(abs(skin - 0.085) - 0.03, roundRect(p.xy - vec2(0.0, 1.20), vec2(0.21, 0.14), 0.06)), BLUE);
    vec2 s = vec2(x, p.y) - vec2(0.36, 1.36);
    s = rot(-0.80) * s;
    r = add(r, max(cloth, roundRect(s - vec2(0.0, 0.40), vec2(0.075, 0.46), 0.03)) * 0.9, BLUE);
    r = add(r, max(length(vec2(x, p.y) - vec2(0.36, 1.36)) - 0.065, abs(skin - 0.10) - 0.035), YELLOW);
  }
  return add(r, max(abs(skin - 0.06) - 0.035, abs(p.y - 0.90) - 0.045), YELLOW);
}
/** Casco, aba e a nervura do meio. O topete sai por trás dele. */
vec2 helmet(vec3 p, vec2 r) {
  vec3 q = p - vec3(0.0, 2.44, -0.02);
  float dome = max(ellipsoid(q, vec3(0.90, 0.62, 0.80)), -q.y);
  float ridge = max(max(ellipsoid(q, vec3(0.97, 0.70, 0.87)), abs(q.x) - 0.12), -q.y) - 0.02;
  float brim = ellipsoid(q - vec3(0.0, 0.0, 0.13), vec3(1.02, 0.075, 0.98));
  return add(r, min(smin(dome, brim, 0.08), ridge), tinted());
}
float mustache(vec3 p) {
  vec3 q = vec3(abs(p.x - 0.015), p.y - 1.63, p.z - 0.84);
  float m = roundCone(q, vec3(0.10, 0.02, 0.02), vec3(0.34, -0.05, -0.05), 0.125, 0.085);
  return smin(m, roundCone(q, vec3(0.34, -0.05, -0.05), vec3(0.50, 0.05, -0.16), 0.085, 0.03), 0.05);
}
/** Bota com biqueira de aço; o cano some dentro do macacão. */
vec2 boot(vec3 p, float side, vec2 r) {
  vec3 f = p - vec3(side * 0.60, 0.23, 0.20);
  f.xz = rot(side * 0.55) * f.xz;
  f.x *= side;
  float foot = ellipsoid(f - vec3(0.08, 0.02, 0.0), vec3(0.50, 0.27, 0.32));
  float shaft = roundCone(f, vec3(-0.18, 0.05, 0.0), vec3(-0.24, 0.42, 0.0), 0.25, 0.23);
  float upper = max(smin(foot, shaft, 0.14), -(f.y + 0.13));
  r = add(r, upper, f.x > 0.32 ? STEEL : BROWN);
  float sole = max(ellipsoid(f - vec3(0.08, -0.12, 0.0), vec3(0.55, 0.24, 0.35)), abs(f.y + 0.16) - 0.055);
  return add(r, sole, INK);
}
/** Aro oval em volta da cabeça ou do pescoço. */
float hoop(vec3 p, vec2 radius, float thick) {
  return length(vec2((length(p.xz / radius) - 1.0) * min(radius.x, radius.y), p.y)) - thick;
}
float star(vec2 p, float size) {
  float k = 6.28318 / 5.0, a = mod(atan(p.x, p.y) + k * 0.5, k) - k * 0.5;
  return length(p) * (cos(a) + abs(sin(a)) * 1.5) - size;
}
vec2 wear(vec3 p, vec2 r) {
  float skin = bodyShape(bodySpace(p)), x = abs(p.x);
  float neck = p.y - 1.44 - 0.10 * smoothstep(0.1, 0.8, x);
  float shirt = max(abs(skin - 0.045) - 0.035, neck);
  float over = abs(skin - 0.10) - 0.03;
  float scarf = max(abs(skin - 0.09) - 0.045, abs(neck + 0.02) - 0.075) * 0.9;
  bool front = p.z > 0.0;
  if (uTint == CHEF) {
    r = add(r, shirt, WHITE);
    if (front) {
      r = add(r, max(abs(skin - 0.085) - 0.02, max(neck + 0.05, abs(p.x - 0.32 + 0.10 * p.y) - 0.012)), STEEL);
      for (int i = 0; i < 3; i++)
        r = add(r, max(length(vec2(x - 0.15, p.y - 1.16 + float(i) * 0.19)) - 0.045, over), BLUE);
      vec3 q = vec3(x, p.y - 1.33, p.z - 0.86);
      r = add(r, ellipsoid(vec3(rot(0.55) * (q.xy - vec2(0.11, -0.07)), q.z), vec3(0.08, 0.17, 0.05)), RED);
      r = add(r, length(q - vec3(0.0, 0.06, 0.03)) - 0.085, RED);
    }
    return add(r, scarf, RED);
  }
  if (uTint == DETECTIVE) {
    r = coat(p, r, TAN);
    if (front) {
      float tie = max(x - 0.05 - 0.06 * smoothstep(1.35, 0.95, p.y), max(p.y - 1.42, 0.86 - p.y));
      r = add(r, max(abs(skin - 0.06) - 0.03, tie) * 0.8, BLUE);
      r = add(r, max(abs(skin - 0.12) - 0.04, abs(roundRect(p.xy - vec2(0.0, 0.84), vec2(0.13, 0.10), 0.03)) - 0.025), YELLOW);
    }
    return add(r, max(over, abs(p.y - 0.84) - 0.055), BROWN);
  }
  if (uTint == ASTRONAUT) {
    r = add(r, shirt, WHITE);
    if (front) {
      r = add(r, max(abs(skin - 0.11) - 0.06, roundRect(p.xy - vec2(0.0, 1.04), vec2(0.34, 0.18), 0.06)) * 0.9, STEEL);
      r = add(r, max(abs(skin - 0.17) - 0.04, length(p.xy - vec2(-0.20, 1.06)) - 0.06), RED);
      r = add(r, max(abs(skin - 0.17) - 0.04, length(p.xy - vec2(-0.03, 1.06)) - 0.06), YELLOW);
      r = add(r, max(abs(skin - 0.17) - 0.03, roundRect(p.xy - vec2(0.19, 1.06), vec2(0.09, 0.07), 0.02)), BLUE);
    }
    return add(r, max(abs(skin - 0.06) - 0.04, abs(p.y - 0.74) - 0.045), BLUE);
  }
  if (uTint == PAJAMA) {
    r = add(r, shirt, SKY);
    if (front) {
      vec2 q = rot(0.75) * (vec2(x, p.y) - vec2(0.20, 1.38));
      r = add(r, max(over, roundRect(q, vec2(0.20, 0.085), 0.05)) * 0.9, WHITE);
      for (int i = 0; i < 3; i++)
        r = add(r, max(length(vec2(p.x, p.y - 1.18 + float(i) * 0.20)) - 0.05, over), YELLOW);
    }
    return r;
  }
  if (uTint == PIRATE) {
    r = coat(p, r, RED);
    if (front) r = add(r, max(abs(skin - 0.13) - 0.04, abs(roundRect(p.xy - vec2(0.0, 0.84), vec2(0.15, 0.12), 0.03)) - 0.03), YELLOW);
    return add(r, max(over, abs(p.y - 0.84) - 0.07), BROWN);
  }
  if (uTint == WIZARD) {
    r = add(r, shirt, PURPLE);
    return add(r, max(over, abs(p.y - 0.80) - 0.04), YELLOW);
  }
  if (uTint == KING) {
    // Manto aberto na frente, com barra de pele.
    float open = max(front ? 0.40 + 0.25 * (1.44 - p.y) - x : -1.0, 0.78 - p.y);
    r = add(r, max(shirt, open), RED);
    r = add(r, max(max(abs(skin - 0.09) - 0.05, neck), max(open, front ? x - 0.58 - 0.25 * (1.44 - p.y) : 1.0)) * 0.9, WHITE);
    r = add(r, max(abs(skin - 0.10) - 0.07, abs(neck + 0.03) - 0.10) * 0.9, WHITE);
    if (front) r = add(r, ellipsoid(p - vec3(0.0, 1.36, 0.92), vec3(0.12, 0.12, 0.07)), YELLOW);
    return r;
  }
  r = add(r, shirt, RED);
  if (front) {
    r = add(r, max(abs(skin - 0.085) - 0.02, roundRect(rot(0.12) * (p.xy - vec2(0.42, 1.02)), vec2(0.13, 0.13), 0.02)), YELLOW);
    vec3 q = vec3(x, p.y - 1.33, p.z - 0.86);
    r = add(r, ellipsoid(vec3(rot(0.75) * (q.xy - vec2(0.13, -0.06)), q.z), vec3(0.085, 0.18, 0.05)), BLUE);
    r = add(r, length(q - vec3(0.0, 0.06, 0.03)) - 0.085, BLUE);
  }
  return add(r, scarf, BLUE);
}
vec2 hat(vec3 p, vec2 r) {
  vec3 q = p - vec3(0.0, 2.44, 0.0);
  if (uTint == CHEF) {
    float a = atan(q.z, q.x), k = 6.28318 / 7.0;
    float s = mod(a + 0.3, k) - k * 0.5, d = length(q.xz);
    float puff = length(vec3(d * cos(s) - 0.52, q.y - 0.42, d * sin(s))) - 0.31;
    puff = smin(puff, ellipsoid(q - vec3(0.0, 0.46, 0.0), vec3(0.60, 0.34, 0.60)), 0.12);
    r = add(r, puff * 0.9, WHITE);
    return add(r, max(length(q.xz / vec2(0.76, 0.70)) * 0.70 - 0.70, abs(q.y - 0.10) - 0.13) - 0.02, WHITE);
  }
  if (uTint == DETECTIVE) {
    float brim = ellipsoid(q - vec3(0.0, 0.02 - 0.10 * q.z * q.z * step(0.0, q.z) + 0.07 * q.x * q.x, 0.06), vec3(1.14, 0.06, 1.02)) * 0.8;
    vec3 c = q - vec3(0.0, 0.0, -0.02);
    float crown = max(ellipsoid(c, vec3(0.78, 0.92, 0.70)), c.y - 0.62);
    crown = -smin(-crown, ellipsoid(c - vec3(0.0, 0.74, 0.0), vec3(0.22, 0.26, 0.62)), 0.12);
    crown = max(crown, -c.y);
    r = add(r, min(crown, brim) * 0.9, TAN);
    return add(r, max(ellipsoid(c, vec3(0.81, 0.95, 0.73)), abs(c.y - 0.13) - 0.075), BROWN);
  }
  if (uTint == ASTRONAUT) {
    vec3 c = p - vec3(0.0, 2.10, 0.0);
    float shell = abs(ellipsoid(c, vec3(1.14, 1.02, 1.04))) - 0.04;
    float hole = p.z > 0.0 ? roundRect(c.xy - vec2(0.0, -0.04), vec2(0.80, 0.60), 0.45) : 1.0;
    r = add(r, max(max(shell, -hole), 1.38 - p.y), WHITE);
    if (p.z > 0.0) r = add(r, max(abs(ellipsoid(c, vec3(1.16, 1.04, 1.06))) - 0.06, abs(hole) - 0.05), BLUE);
    r = add(r, hoop(p - vec3(0.0, 1.40, 0.0), vec2(0.90, 0.82), 0.085), STEEL);
    vec3 e = vec3(abs(c.x) - 1.12, c.y, c.z);
    r = add(r, max(length(e.yz) - 0.24, abs(e.x) - 0.07) - 0.03, YELLOW);
    r = add(r, capsule(c, vec3(1.18, 0.1, 0.0), vec3(1.26, 0.86, 0.0), 0.025), STEEL);
    return add(r, length(c - vec3(1.26, 0.90, 0.0)) - 0.075, RED);
  }
  if (uTint == PAJAMA) {
    float cap = max(ellipsoid(q, vec3(0.78, 0.60, 0.72)), -q.y);
    cap = smin(cap, roundCone(q, vec3(0.05, 0.30, 0.0), vec3(0.62, 0.48, 0.05), 0.36, 0.23), 0.20);
    cap = smin(cap, roundCone(q, vec3(0.62, 0.48, 0.05), vec3(1.04, 0.06, 0.12), 0.23, 0.10), 0.08);
    r = add(r, cap * 0.9, SKY);
    r = add(r, length(q - vec3(1.08, -0.10, 0.14)) - 0.16, WHITE);
    return add(r, hoop(q - vec3(0.0, 0.03, 0.0), vec2(0.76, 0.70), 0.11), WHITE);
  }
  if (uTint == PIRATE) {
    float dome = max(ellipsoid(q, vec3(0.80, 0.56, 0.72)), -q.y);
    vec3 c = q - vec3(0.0, -0.04 + 0.16 * q.x * q.x, 0.62);
    float flap = max(ellipsoid(c, vec3(1.16, 0.70, 0.16)), -c.y);
    float trim = max(ellipsoid(c + vec3(0.0, 0.0, 0.03), vec3(1.22, 0.76, 0.14)), -c.y);
    r = add(r, min(dome, flap) * 0.7, NAVY);
    r = add(r, trim * 0.7, YELLOW);
    vec3 s = q - vec3(0.0, 0.36, 0.76);
    float bones = min(capsule(s, vec3(-0.24, -0.16, 0.0), vec3(0.24, 0.10, 0.0), 0.035), capsule(s, vec3(0.24, -0.16, 0.0), vec3(-0.24, 0.10, 0.0), 0.035));
    float skull = smin(ellipsoid(s - vec3(0.0, 0.03, 0.02), vec3(0.15, 0.13, 0.08)), ellipsoid(s - vec3(0.0, -0.09, 0.02), vec3(0.085, 0.07, 0.07)), 0.04);
    r = add(r, min(bones, skull), WHITE);
    // Tapa-olho, maior que o olho para cobri-lo quando ele se move.
    float skin = bodyShape(bodySpace(p));
    if (p.z > 0.0) {
      r = add(r, max(abs(skin - 0.05) - 0.03, roundRect(p.xy - vec2(0.33, 2.05), vec2(0.31, 0.42), 0.28)), BROWN);
      vec2 l = rot(-0.62) * (p.xy - vec2(0.33, 2.05));
      r = add(r, max(abs(skin - 0.03) - 0.02, abs(l.y) - 0.03), BROWN);
    }
    return r;
  }
  if (uTint == WIZARD) {
    float cone = roundCone(q, vec3(0.0, 0.0, 0.0), vec3(0.06, 0.52, 0.0), 0.70, 0.22);
    cone = smin(max(cone, -q.y), roundCone(q, vec3(0.06, 0.52, 0.0), vec3(0.42, 0.70, 0.05), 0.20, 0.05), 0.12);
    float brim = ellipsoid(q - vec3(0.0, 0.05 * sin(q.x * 3.0), 0.06), vec3(1.20, 0.07, 1.02));
    r = add(r, min(cone, brim) * 0.8, PURPLE);
    r = add(r, hoop(q - vec3(0.0, 0.10, 0.0), vec2(0.70, 0.70), 0.06), YELLOW);
    vec3 b = p - vec3(0.0, 1.50, 0.66);
    b.x += 0.05 * sin(p.y * 9.0) * smoothstep(1.4, 0.9, p.y);
    float beard = roundCone(b, vec3(0.0), vec3(0.04, -0.72, 0.16), 0.36, 0.07) - 0.018 * sin(b.x * 34.0) * smoothstep(1.5, 1.2, p.y);
    r = add(r, beard * 0.8, WHITE);
    return add(r, mustache(p), WHITE);
  }
  if (uTint == KING) {
    float a = atan(q.x, q.z), k = 6.28318 / 8.0, s = mod(a + k * 0.5, k) - k * 0.5;
    float wide = 0.72 + 0.10 * q.y, d = length(q.xz / vec2(1.05, 0.98));
    float top = q.y - 0.20 - 0.36 * (1.0 - abs(s) / (k * 0.5));
    r = add(r, max(max(abs(d - wide) - 0.035, top * 0.6), -q.y) - 0.01, YELLOW);
    r = add(r, hoop(q - vec3(0.0, 0.02, 0.0), vec2(0.77, 0.72), 0.07), YELLOW);
    r = add(r, length(vec3(d * sin(s), q.y - 0.58, d * cos(s) - 0.78)) - 0.075, YELLOW);
    r = add(r, ellipsoid(vec3(d * sin(s), q.y - 0.21, d * cos(s) - 0.78), vec3(0.075, 0.095, 0.05)), mod(floor((a + k * 0.5) / k), 2.0) == 0.0 ? RED : BLUE);
    return add(r, max(ellipsoid(q - vec3(0.0, 0.05, 0.0), vec3(0.66, 0.44, 0.62)), -q.y), RED);
  }
  float a = atan(q.z, q.x);
  float fray = 0.035 * sin(a * 23.0) + 0.02 * sin(a * 41.0);
  float brim = ellipsoid(q - vec3(0.0, 0.10 * q.x * q.x, 0.05), vec3(1.28 + fray, 0.065, 1.10 + fray));
  float dome = max(ellipsoid(q, vec3(0.78, 0.68, 0.72)), -q.y);
  r = add(r, min(dome, brim) * 0.7, STRAW);
  return add(r, max(ellipsoid(q, vec3(0.81, 0.71, 0.75)), abs(q.y - 0.14) - 0.075), RED);
}
float gear(vec3 p) {
  vec3 q = p - vec3(0.0, 1.5, 0.0);
  float a = atan(q.y, q.x), k = 6.28318 / 10.0, d = length(q.xy);
  float s = mod(a + k * 0.5, k) - k * 0.5;
  vec2 tooth = d * vec2(cos(s), sin(s));
  float shape = min(d - 1.02, roundRect(tooth - vec2(1.08, 0.0), vec2(0.24, 0.17 - (tooth.x - 1.08) * 0.22), 0.05));
  shape = max(shape, 0.36 - d);
  float hub = max(d - 0.58, 0.36 - d);
  vec2 w = vec2(shape + 0.06, abs(q.z) - 0.12), h = vec2(hub + 0.06, abs(q.z) - 0.24);
  return min(min(max(w.x, w.y), 0.0) + length(max(w, 0.0)), min(max(h.x, h.y), 0.0) + length(max(h, 0.0))) - 0.06;
}

vec2 scene(vec3 p) {
  vec2 r = vec2(1e3, 0.0);
  vec3 b = bodySpace(p);
  if (part == BODY || part == STANDING) r = add(r, bodyShape(b), INK);
  // O corpo entra para esconder o que fica atrás dele, mas não é desenhado de novo.
  if (part == CLOTHES || part == GLASSES || part == OVERALLS || part == HELMET || part == MUSTACHE || part == WEAR || part == HAT)
    r = add(r, bodyShape(b), BODY_HOLE);
  if (part == WEAR) r = wear(p, r);
  if (part == HAT) r = hat(p, r);
  if (part == CLOTHES) r = clothes(p, r);
  if (part == OVERALLS) r = overalls(p, r);
  if (part == HELMET) r = helmet(p, r);
  if (part == MUSTACHE) r = add(r, mustache(p), WHITE);
  if (part == BOOTS) r = boot(p, 1.0, boot(p, -1.0, r));
  if (part == GEAR) r = add(r, gear(p) * 0.9, tinted());
  if (part == WRENCH) {
    vec3 q = p - vec3(1.12, 1.30, 0.95);
    float handle = roundRect(q.xy - vec2(0.0, 0.22), vec2(0.075, 0.62), 0.07);
    float jaw = max(length(q.xy - vec2(0.0, 0.98)) - 0.27, -roundRect(q.xy - vec2(0.0, 1.20), vec2(0.115, 0.26), 0.04));
    float eye = max(length(q.xy - vec2(0.0, -0.46)) - 0.17, 0.085 - length(q.xy - vec2(0.0, -0.46)));
    vec2 w = vec2(min(smin(handle, jaw, 0.08), eye) + 0.035, abs(q.z) - 0.035);
    r = add(r, min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - 0.035, STEEL);
  }
  if (part == HAMMER) {
    vec3 q = p - vec3(1.12, 1.30, 0.95);
    r = add(r, capsule(q, vec3(0.0, -0.42, 0.0), vec3(0.0, 0.92, 0.0), 0.06), WOOD);
    r = add(r, max(length(q.yz - vec2(0.95, 0.0)) - 0.135, abs(q.x) - 0.30) - 0.03, STEEL);
  }
  if (part == MUG) {
    vec3 q = p - vec3(1.27, 1.47, 0.95);
    float side = length(q.xz);
    r = add(r, max(abs(side - 0.21) - 0.025, abs(q.y) - 0.24) - 0.015, YELLOW);
    r = add(r, max(side - 0.20, abs(q.y - 0.15) - 0.03), BROWN);
    r = add(r, length(vec2(length(q.xy - vec2(0.24, 0.0)) - 0.13, q.z)) - 0.035, YELLOW);
  }
  if (part == GLASSES) {
    for (int i = -1; i <= 1; i += 2) {
      float s = float(i);
      vec3 q = p - vec3(0.018 + s * 0.29, 2.06, 0.86);
      vec2 rim = vec2(roundRect(q.xy, vec2(0.265, 0.36), 0.25), q.z);
      r = add(r, length(rim) - 0.034, YELLOW);
      r = add(r, capsule(p, vec3(0.018 + s * 0.56, 2.12, 0.85), vec3(s * 0.88, 2.10, 0.15), 0.03), YELLOW);
    }
    r = add(r, capsule(p, vec3(-0.01, 2.14, 0.88), vec3(0.05, 2.14, 0.88), 0.032), YELLOW);
  }
  if (part == POINTER) {
    vec3 a = vec3(1.02, 1.30, 1.0), z = vec3(1.36, 2.78, 1.0);
    r = add(r, capsule(p, a, z, 0.042), WOOD);
    r = add(r, length(p - z) - 0.085, BLUE);
  }
  if (part == TUFT) {
    // Topete em forma de apóstrofo (o de "I've").
    float tuft = length(b - vec3(0.06, 1.44, 0.0)) - 0.185;
    tuft = smin(tuft, roundCone(b, vec3(0.165, 1.40, 0.0), vec3(0.10, 1.19, 0.0), 0.10, 0.065), 0.06);
    tuft = smin(tuft, roundCone(b, vec3(0.10, 1.19, 0.0), vec3(-0.07, 0.98, 0.0), 0.065, 0.03), 0.05);
    r = add(r, tuft, INK);
  }
  if (part == FEET || part == STANDING) {
    vec3 f = p - vec3(-0.62, 0.21, 0.22);
    f.xz = rot(-0.45) * f.xz;
    f.xy = rot(-0.16) * f.xy;
    r = add(r, ellipsoid(f, vec3(0.52, 0.22, 0.31)), INK);
    f = p - vec3(0.66, 0.21, 0.18);
    f.xz = rot(0.45) * f.xz;
    f.xy = rot(0.16) * f.xy;
    r = add(r, ellipsoid(f, vec3(0.52, 0.22, 0.31)), INK);
  }
  if (part == HAND) r = add(r, ellipsoid(p - vec3(0.0, 1.5, 1.0), vec3(0.225, 0.37, 0.24)), INK);
  if (part == BUBBLE) {
    vec3 q = bubbleSpace(p);
    float flat2 = roundRect(q.xy, vec2(0.86, 0.50), 0.24);
    flat2 = smin(flat2, triangle(q.xy, vec2(-0.52, -0.42), vec2(-0.10, -0.42), vec2(-0.52, -0.74)) - 0.04, 0.10);
    vec2 w = vec2(flat2 + 0.07, abs(q.z) - 0.03);
    r = add(r, min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - 0.07, YELLOW);
  }
  if (part == PENCIL) {
    vec3 q = pencilSpace(p);
    float c = length(q.xz) - 0.125;
    float tip = max(length(q.xz) * 0.92 - (q.y + 1.02) * 0.36, -(q.y + 1.02));
    r = add(r, max(c, abs(q.y) - 0.68) - 0.015, YELLOW);
    r = add(r, max(tip, q.y + 0.68), q.y < -0.90 ? INK : WOOD);
    r = add(r, max(c, abs(q.y - 0.79) - 0.11) - 0.03, BLUE);
  }
  if (part == LANTERN) {
    vec3 q = p - vec3(1.13, 0.70, 0.95);
    q.xy = rot(0.07) * q.xy;
    float ring = length(vec2(length(q.xy - vec2(0.0, 0.50)) - 0.27, q.z)) - 0.035;
    r = add(r, ring, INK);
    float side = length(q.xz);
    r = add(r, max(side - 0.24 + 0.05 * q.y * q.y * 6.0, abs(q.y) - 0.25) - 0.03, GLASS);
    r = add(r, max(side - 0.29, abs(q.y + 0.33) - 0.05) - 0.03, BLUE);
    r = add(r, max(side - 0.27 + max(q.y - 0.30, 0.0) * 0.9, abs(q.y - 0.36) - 0.09) - 0.03, BLUE);
    float a = atan(q.z, q.x), k = 1.5708;
    a = mod(a + 0.4, k) - k * 0.5;
    vec2 bar = side * vec2(cos(a), sin(a)) - vec2(0.29, 0.0);
    r = add(r, max(length(bar) - 0.022, abs(q.y) - 0.32), BLUE);
  }
  return r;
}

/** As reticências são pintadas no balão. Os olhos ficam em SVG, para piscar. */
float paint(vec3 p, float m) {
  if (m == YELLOW && part == BUBBLE) {
    vec3 q = bubbleSpace(p);
    if (q.z > 0.05)
      for (int i = -1; i <= 1; i++)
        if (length(q.xy - vec2(float(i) * 0.30, 0.0)) < 0.088) return DARK_YELLOW;
  }
  if (part == WEAR || part == HAT) {
    if (uTint == PAJAMA && m == SKY) return mod(p.x * 5.0 + 0.25, 1.0) < 0.5 ? WHITE : SKY;
    if (uTint == PIRATE && part == WEAR && m == WHITE) return mod(p.y * 7.0, 1.0) < 0.5 ? NAVY : WHITE;
    if (uTint == PIRATE && part == HAT && m == WHITE && length(vec2(abs(p.x) - 0.06, p.y - 2.83)) < 0.035) return INK;
    if (uTint == WIZARD && m == PURPLE) {
      vec2 cell = vec2(0.46, 0.40), q = p.xy + vec2(0.10, 0.06);
      q.x += mod(floor(q.y / cell.y), 2.0) * cell.x * 0.5;
      if (star(mod(q, cell) - cell * 0.5, 0.075) < 0.0) return YELLOW;
    }
    if (uTint == KING && part == WEAR && m == WHITE) {
      vec2 q = vec2(abs(p.x), p.y) * 6.5;
      q.x += mod(floor(q.y), 2.0) * 0.5;
      if (length((fract(q) - 0.5) * vec2(1.6, 1.0)) < 0.22) return INK;
    }
    if (uTint == CAIPIRA && part == WEAR && m == RED) {
      bool h = mod(p.y * 4.5, 1.0) < 0.42, v = mod(p.x * 4.5 + 0.21, 1.0) < 0.42;
      return h && v ? NAVY : h || v ? RED : WHITE;
    }
    if (uTint == CAIPIRA && m == STRAW && mod(length(p.xz) < 0.80 ? p.y * 9.0 : length(p.xz) * 9.0, 1.0) < 0.12) return DARK_YELLOW_CLOTH;
  }
  return m;
}

vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.0008, -0.0008);
  return normalize(e.xyy * scene(p + e.xyy).x + e.yyx * scene(p + e.yyx).x +
                   e.yxy * scene(p + e.yxy).x + e.xxx * scene(p + e.xxx).x);
}
float softShadow(vec3 o, vec3 d, float k) {
  float res = 1.0, t = 0.03;
  for (int i = 0; i < 48; i++) {
    float h = scene(o + d * t).x;
    res = min(res, 0.5 + 0.5 * k * h / t);
    if (res < 0.0 || t > 6.0) break;
    t += clamp(h, 0.02, 0.18);
  }
  res = clamp(res, 0.0, 1.0);
  return res * res * (3.0 - 2.0 * res);
}
float occlusion(vec3 p, vec3 n) {
  float o = 0.0, s = 1.0;
  for (int i = 1; i <= 6; i++) {
    float h = 0.07 * float(i);
    o += (h - scene(p + n * h).x) * s;
    s *= 0.78;
  }
  return clamp(1.0 - 1.15 * o, 0.0, 1.0);
}
vec3 baseColor(float m) {
  if (m == YELLOW) return vec3(1.0, 0.58, 0.035);
  if (m == DARK_YELLOW) return vec3(0.010, 0.013, 0.022);
  if (m == WOOD) return vec3(0.86, 0.60, 0.36);
  if (m == WHITE) return vec3(0.86, 0.90, 0.97);
  if (m == DARK_YELLOW_CLOTH) return vec3(0.85, 0.40, 0.02);
  if (m == GLASS) return vec3(1.0, 0.70, 0.16);
  if (m == BROWN) return vec3(0.30, 0.115, 0.035);
  if (m == RED) return vec3(0.68, 0.030, 0.035);
  if (m == PURPLE) return vec3(0.150, 0.045, 0.50);
  if (m == STRAW) return vec3(0.92, 0.58, 0.17);
  if (m == TAN) return vec3(0.52, 0.31, 0.13);
  if (m == NAVY) return vec3(0.014, 0.040, 0.20);
  if (m == SKY) return vec3(0.16, 0.42, 0.92);
  if (m == STEEL) return vec3(0.40, 0.46, 0.55);
  if (m == BLUE) return vec3(0.012, 0.125, 0.74);
  return vec3(0.010, 0.013, 0.022);
}

void main() {
  part = uPart;
  vec2 uv = uWindow.xy + (gl_FragCoord.xy + uJitter - 0.5 * uSize) / uSize.y * uWindow.z;
  vec3 ro = vec3(0.0, 2.1, 11.0), target = vec3(0.0, 1.50, 0.0);
  vec3 w = normalize(target - ro), u = normalize(cross(w, vec3(0, 1, 0))), v = cross(u, w);
  vec3 rd = normalize(uv.x * u + uv.y * v + 3.02 * w);
  vec3 key = normalize(vec3(-0.55, 0.95, 0.62)), fill = normalize(vec3(0.9, 0.35, 0.5));

  float t = 7.0, m = 0.0;
  for (int i = 0; i < 160; i++) {
    vec2 h = scene(ro + rd * t);
    if (h.x < 0.0006) { m = h.y; break; }
    t += h.x * 0.8;
    if (t > 16.0) break;
  }
  if (m > 0.0) {
    if (m == BODY_HOLE) { outColor = vec4(0.0); return; }
    vec3 p = ro + rd * t, n = normalAt(p);
    m = paint(p, m);
    vec3 c = baseColor(m), hv = normalize(key - rd);
    float ao = occlusion(p, n), sh = softShadow(p + n * 0.01, key, 5.0);
    float diff = max(dot(n, key), 0.0) * sh;
    float wrap = 0.5 + 0.5 * n.y;
    vec3 light = vec3(1.75, 1.68, 1.58) * diff + vec3(0.50, 0.56, 0.68) * wrap * ao +
                 vec3(0.26, 0.29, 0.36) * max(dot(n, fill), 0.0) * ao + vec3(0.16) * (1.0 - wrap) * ao;
    vec3 col = c * light;
    bool dark = m == INK;
    float gloss = dark ? 0.085 : 0.05;
    col += gloss * pow(max(dot(n, hv), 0.0), 14.0) * sh;
    col += (dark ? 0.055 : 0.03) * smoothstep(0.1, 1.0, n.y) * ao;
    float fres = pow(1.0 - max(dot(n, -rd), 0.0), 3.5);
    col += fres * ao * (dark ? vec3(0.10, 0.12, 0.17) : vec3(0.08));
    if (m == GLASS) col += vec3(0.75, 0.38, 0.06) * (0.4 + 0.6 * max(dot(n, -rd), 0.0));
    col = col / (1.0 + 0.18 * col);
    outColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
    return;
  }
  // Chão invisível: só a sombra aparece, na imagem dos pés.
  outColor = vec4(0.0);
  if (part != FEET && part != BOOTS) return;
  part = STANDING;
  float tg = -ro.y / rd.y;
  if (tg > 0.0) {
    vec3 p = ro + rd * tg;
    float sh = 1.0 - softShadow(p + vec3(0, 0.01, 0), key, 2.4);
    float near = 1.0 - occlusion(p, vec3(0, 1, 0));
    float a = clamp(sh * 0.34 + near * 0.55, 0.0, 0.8);
    a *= smoothstep(1.95, 0.9, length(p.xz * vec2(1.0, 0.8)));
    outColor = vec4(0.05, 0.09, 0.22, a);
  }
}
