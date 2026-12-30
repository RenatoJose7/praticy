// Uma pessoa por linha: o jogador, Dana, Samuel, o homem e três convidados. Colunas em layout.ts.
uniform vec3 uFrame; // largura, altura e linha dos pés

int who;
float walk, phase, breath;
const float SKIN = 1.0, HAIR = 2.0, TOP = 3.0, LOW = 4.0, SHOE = 5.0, EXTRA = 6.0, METAL = 7.0, INK = 8.0, GOLD = 9.0, WHITE = 10.0, HAND = 11.0;

vec2 mascot(vec3 p) {
  float hop = abs(sin(phase)) * 2.2 * walk + breath * 0.5;
  float swing = sin(phase) * walk;
  vec3 b = p - vec3(0.0, 21.0 + hop, 0.0);
  b.xy = rot(swing * 0.07) * b.xy;
  float body = smin(ell(b + vec3(0, 2.5, 0), vec3(11.6, 11.4 - breath * 0.3, 9.6)), ell(b - vec3(0, 4.4, 0), vec3(10.6, 9.6, 9.0)), 4.0);
  vec2 r = vec2(body, INK);
  float tuft = length(b - vec3(0.8, 18.0, 0.0)) - 2.7;
  tuft = smin(tuft, cap(b, vec3(2.0, 17.4, 0.0), vec3(-0.8, 12.2, 0.0), 1.7, 0.7), 1.0);
  r = pick(r, tuft, INK);
  for (int i = 0; i < 2; i++) {
    float side = i == 0 ? -1.0 : 1.0, s = swing * side;
    r = pick(r, ell(p - vec3(side * 6.2, 3.0 + max(-cos(phase) * side, 0.0) * 3.0 * walk, 2.0 + s * 6.5), vec3(4.4, 2.9, 6.0)), INK);
    r = pick(r, ell(b - vec3(side * 12.6, -2.0 + abs(s), 2.0 - s * 5.5), vec3(3.0, 4.4, 3.2)), INK);
  }
  // Balãozinho no peito, como um broche.
  vec3 q = b - vec3(0.0, -4.6, 8.6);
  r = pick(r, min(rbox(q, vec3(5.2, 3.2, 1.6), 1.4), cap(q, vec3(-3.0, -2.0, 0.0), vec3(-4.2, -5.0, 0.0), 1.2, 0.4)), GOLD);
  return r;
}
vec2 human(vec3 p) {
  float bob = abs(cos(phase)) * 1.1 * walk + breath * 0.35;
  float hip = 23.5 + bob;
  vec2 r = vec2(1e3, 0.0);
  bool dana = who == 1 || who == 4 || who == 6, sam = who == 2;
  for (int i = 0; i < 2; i++) {
    float side = i == 0 ? -1.0 : 1.0, a = sin(phase) * side * walk;
    float lift = max(-cos(phase) * side, 0.0) * walk;
    vec3 h = vec3(side * 2.7, hip, 0.0), foot = vec3(side * 3.0, 2.4 + lift * 4.0, a * 8.5);
    vec3 knee = mix(h, foot, 0.5) + vec3(side * 0.3, 0.6, 1.4 + lift * 3.2);
    r = pick(r, min(cap(p, h, knee, 3.4, 2.7), cap(p, knee, foot, 2.7, 2.1)), LOW);
    r = pick(r, ell(p - foot - vec3(0.0, -0.6, 1.5), vec3(2.3, 1.9, 4.2)), SHOE);
    // Braços: o do homem segura a fita; os de Samuel vão à frente, no carrinho.
    float s = -a * 0.8;
    vec3 sh = vec3(side * 6.2, hip + 14.6, 0.0);
    vec3 hand = vec3(side * 7.6, hip + 1.6, 1.5 + s * 8.0);
    if (who == 3) hand = vec3(side * 6.0, hip + 6.0, 7.0 + s * 2.0);
    if (who == 4 || who == 5) hand = vec3(side * 9.0, hip + 20.0 + side * breath, 3.0);
    else if (dana) hand = side < 0.0 ? vec3(-3.0, hip + 6.6, 6.8) : vec3(3.4, hip + 6.0, 6.8);
    vec3 elbow = mix(sh, hand, 0.52) + vec3(side * 1.7, -0.6, -1.4);
    r = pick(r, min(cap(p, sh, elbow, 2.6, 2.1), cap(p, elbow, hand, 2.1, 1.7)), TOP);
    r = pick(r, length(p - hand - vec3(0.0, -0.8, 0.4)) - 1.9, HAND);
    if (who == 3 && side > 0.0) {
      vec3 q = p - hand - vec3(0.0, 1.0, 2.6);
      r = pick(r, max(abs(length(q.xy) - 2.6) - 1.0, abs(q.z) - 1.3), GOLD);
    }
  }
  vec3 t = p - vec3(0.0, hip + 7.6, 0.0);
  float torso = smin(ell(t - vec3(0.0, 4.6, 0.0), vec3(7.0, 6.2, 4.4)), ell(t + vec3(0.0, 4.4, 0.0), vec3(sam ? 6.4 : 5.4, 6.4, sam ? 5.0 : 4.2)), 5.0);
  r = pick(r, torso, TOP);
  // Camisa por baixo, avental ou zíper.
  if (dana) r = pick(r, max(torso - 0.35, max(abs(t.x) - 1.9, -t.z)), WHITE);
  if (sam) r = pick(r, max(torso - 0.6, max(max(abs(t.x) - 4.0, -t.z), t.y - 5.0)), EXTRA);
  if (who == 3) { r = pick(r, max(torso - 0.4, max(abs(t.x) - 0.7, -t.z)), METAL); r = pick(r, cap(t, vec3(-3.6, 9.6, -0.6), vec3(3.6, 9.6, -0.6), 2.3, 2.3), EXTRA); }
  if (who == 1) r = pick(r, box(t - vec3(0.4, 0.4, 5.2), vec3(1.4, 1.9, 0.5)), METAL);
  r = pick(r, cap(t, vec3(0.0, 9.0, 0.0), vec3(0.0, 13.0, 0.3), 2.0, 2.0), SKIN);
  // Cabeça.
  vec3 c = t - vec3(0.0, 18.2, 0.6);
  float head = smin(ell(c - vec3(0.0, 0.8, 0.0), vec3(5.5, 5.9, 5.6)), ell(c + vec3(0.0, 2.8, -0.6), vec3(4.2, 3.8, 4.2)), 2.0);
  r = pick(r, head, SKIN);
  r = pick(r, ell(c - vec3(0.0, -0.8, 5.8), vec3(0.9, 1.3, 1.2)), SKIN);
  r = pick(r, ell(vec3(abs(c.x) - 5.4, c.y, c.z), vec3(0.8, 1.5, 1.2)), SKIN);
  if (dana) {
    float hair = max(ell(c - vec3(0.0, 1.8, -0.9), vec3(6.6, 6.6, 6.4)), -(ell(c - vec3(0.0, -1.2, 5.0), vec3(4.6, 5.4, 4.4))));
    hair = min(hair, ell(vec3(abs(c.x) - 5.0, c.y + 3.6, c.z + 1.0), vec3(2.0, 5.4, 3.4)));
    r = pick(r, min(hair, length(c - vec3(0.0, 8.2, -2.6)) - 3.0), HAIR);
  } else if (sam) {
    float hair = max(ell(c - vec3(0.0, 0.8, -1.0), vec3(6.3, 6.0, 6.0)), -(ell(c - vec3(0.0, 0.6, 4.4), vec3(5.0, 6.4, 5.4))));
    r = pick(r, max(hair, c.y - 3.0), HAIR);
    // Boné e bigode.
    r = pick(r, max(ell(c - vec3(0.0, 2.6, -0.2), vec3(6.4, 5.8, 6.4)), 2.8 - c.y), EXTRA);
    r = pick(r, ell(c - vec3(0.0, 3.4, 6.4), vec3(4.4, 0.8, 3.0)), EXTRA);
    r = pick(r, ell(vec3(abs(c.x) - 1.3, c.y + 2.6, c.z - 5.4), vec3(1.8, 0.9, 0.9)), HAIR);
  } else {
    float hair = max(ell(c - vec3(0.0, 2.2, -0.8), vec3(6.4, 6.2, 6.3)), -(ell(c - vec3(0.4, -1.4, 5.2), vec3(5.0, 5.0, 4.8))));
    hair = min(hair, ell(c - vec3(2.0, 6.4, 2.6), vec3(4.4, 2.2, 3.2)));
    r = pick(r, hair, HAIR);
  }
  return r;
}
vec2 scene(vec3 p) { return who == 0 ? mascot(p) : human(p); }
vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.05, -0.05);
  return normalize(e.xyy * scene(p + e.xyy).x + e.yyx * scene(p + e.yyx).x + e.yxy * scene(p + e.yxy).x + e.xxx * scene(p + e.xxx).x);
}
vec3 color(vec3 p, float m) {
  if (who == 0) {
    float hop = abs(sin(phase)) * 2.2 * walk + breath * 0.5;
    vec3 b = p - vec3(0.0, 21.0 + hop, 0.0);
    b.xy = rot(sin(phase) * walk * 0.07) * b.xy;
    if (m == GOLD) return length(vec2(abs(abs(b.x) - 1.0) - 1.0, b.y + 4.6)) < 0.7 ? vec3(0.02) : vec3(1.0, 0.58, 0.06);
    if (b.z > 0.0 && ell(vec3(abs(b.x) - 3.6, b.y - 4.4, 0.0), vec3(1.75, 3.4, 9.0)) < 0.0) return vec3(1.6);
    return vec3(0.018, 0.025, 0.048);
  }
  float hip = 23.5 + abs(cos(phase)) * 1.1 * walk + breath * 0.35;
  vec3 c = p - vec3(0.0, hip + 25.8, 0.6);
  if (who > 3) {
    vec3 tone = who == 4 ? vec3(0.22, 0.10, 0.055) : who == 5 ? vec3(0.78, 0.46, 0.32) : vec3(0.55, 0.30, 0.17);
    if (m == SKIN) return c.z > 2.0 && abs(abs(c.x) - 2.2) < 0.85 && abs(c.y - 0.6) < 1.15 ? vec3(0.015) : c.z > 2.0 && abs(c.x) < 2.0 && abs(c.y + 3.4) < 0.8 ? vec3(0.75) : tone;
    if (m == HAND) return tone;
    if (m == HAIR) return who == 4 ? vec3(0.02) : who == 5 ? vec3(0.62, 0.36, 0.10) : vec3(0.10, 0.04, 0.03);
    if (m == TOP) return who == 4 ? vec3(0.62, 0.42, 0.03) : who == 5 ? vec3(0.04, 0.34, 0.36) : vec3(0.30, 0.09, 0.42);
    if (m == LOW) return vec3(0.08, 0.09, 0.14);
    return m == SHOE ? vec3(0.04) : vec3(0.70);
  }
  vec3 skin = who == 1 ? vec3(0.80, 0.47, 0.30) : who == 2 ? vec3(0.27, 0.125, 0.065) : vec3(0.66, 0.36, 0.21);
  if (m == SKIN) {
    if (c.z > 2.0) {
      if (abs(abs(c.x) - 2.2) < 0.85 && abs(c.y - 0.6) < 1.15) return vec3(0.015);
      if (abs(abs(c.x) - 2.2) < 1.3 && abs(c.y - 3.0) < 0.4) return skin * 0.35;
      if (abs(c.x) < 1.6 && abs(c.y + 3.6) < 0.45) return skin * vec3(0.6, 0.3, 0.3);
      if (abs(abs(c.x) - 3.4) < 1.1 && abs(c.y + 1.6) < 0.8) return skin * vec3(1.15, 0.85, 0.8);
    }
    return skin;
  }
  if (m == HAND) return skin;
  if (m == SHOE) return vec3(0.045, 0.035, 0.045);
  if (m == WHITE) return vec3(0.75, 0.76, 0.78);
  if (m == METAL) return vec3(0.62, 0.70, 0.80);
  if (m == GOLD) return vec3(0.85, 0.62, 0.30);
  if (who == 1) return m == HAIR ? vec3(0.32, 0.09, 0.03) : m == TOP ? vec3(0.56, 0.06, 0.15) : vec3(0.05, 0.07, 0.15);
  if (who == 2) return m == HAIR ? vec3(0.66, 0.68, 0.70) : m == TOP ? vec3(0.42, 0.46, 0.50) : m == EXTRA ? vec3(0.03, 0.30, 0.20) : vec3(0.03, 0.27, 0.18);
  return m == HAIR ? vec3(0.030, 0.022, 0.028) : m == TOP ? vec3(0.66, 0.30, 0.04) : m == EXTRA ? vec3(0.14, 0.26, 0.44) : vec3(0.07, 0.11, 0.22);
}
void main() {
  vec2 px = vec2(gl_FragCoord.x + uJitter.x, uSize.y - gl_FragCoord.y + uJitter.y);
  int col = int(px.x / uFrame.x);
  who = int(px.y / uFrame.y);
  vec2 q = vec2(mod(px.x, uFrame.x) - uFrame.x * 0.5, uFrame.z - mod(px.y, uFrame.y));
  const float TAU = 6.2831853;
  float yaw;
  if (col < 4) { yaw = 0.62; walk = 0.0; phase = 0.0; breath = sin(float(col) / 4.0 * TAU); }
  else if (col < 12) { yaw = 1.25; walk = 1.0; phase = float(col - 4) / 8.0 * TAU; }
  else if (col < 16) { yaw = 3.14159; walk = 0.8; phase = float(col - 12) / 4.0 * TAU; }
  else { yaw = 0.0; walk = 0.8; phase = float(col - 16) / 4.0 * TAU; }
  mat3 turn = mat3(cos(yaw), 0.0, sin(yaw), 0.0, 1.0, 0.0, -sin(yaw), 0.0, cos(yaw));
  vec3 rd = turn * vec3(0.0, -SIN, -COS);
  vec3 ro = turn * vec3(q.x, q.y * COS, -q.y * SIN) - rd * 90.0;
  outColor = vec4(0.0);
  float t = 40.0, m = 0.0;
  for (int i = 0; i < 90; i++) {
    vec2 h = scene(ro + rd * t);
    if (h.x < 0.03) { m = h.y; break; }
    t += h.x * 0.8;
    if (t > 150.0) return;
  }
  if (m == 0.0) return;
  vec3 p = ro + rd * t, n = normalAt(p);
  // Luz quente de cima e contraluz azul das janelas, presas à tela e não à pessoa.
  vec3 key = turn * normalize(vec3(0.35, 0.8, 0.55)), back = turn * normalize(vec3(-0.8, 0.35, -0.35));
  float s = 1.0, d = 0.8;
  for (int i = 0; i < 18; i++) { float h = scene(p + n * 0.3 + key * d).x; s = min(s, 6.0 * h / d); d += clamp(h, 0.5, 4.0); if (s < 0.02) break; }
  float ao = clamp(0.35 + 0.65 * scene(p + n * 2.5).x / 2.5, 0.0, 1.0);
  vec3 l = vec3(1.75, 1.42, 1.02) * max(dot(n, key), 0.0) * clamp(s, 0.0, 1.0) + vec3(0.21, 0.26, 0.40) * (0.65 + 0.35 * n.y) * ao;
  vec3 c = color(p, m) * l + vec3(0.18, 0.34, 0.72) * pow(max(dot(n, back), 0.0), 1.5) * 0.8;
  if (m == INK) c += vec3(0.10, 0.14, 0.26) * pow(max(dot(n, normalize(key - rd)), 0.0), 10.0);
  outColor = vec4(film(c), 1.0);
}
