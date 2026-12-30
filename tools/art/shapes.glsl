#version 300 es
// Formas e câmera comuns ao saguão e às pessoas. Desenho próprio, feito de matemática.
precision highp float;
precision highp int;
uniform vec2 uSize;
uniform vec2 uJitter;
out vec4 outColor;

// Câmera inclinada: um pixel de tela por unidade, chão visível abaixo da parede.
const float SIN = 0.375, COS = 0.927;

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float box(vec3 p, vec3 b) {
  vec3 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
}
float rbox(vec3 p, vec3 b, float r) { return box(p, b - r) - r; }
float cyl(vec3 p, float r, float h) {
  vec2 d = vec2(length(p.xz) - r, abs(p.y) - h);
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0));
}
float cone(vec3 p, float low, float high, float h) {
  float k = clamp((p.y + h) / (2.0 * h), 0.0, 1.0);
  return max((length(p.xz) - mix(low, high, k)) * 0.85, abs(p.y) - h);
}
float cap(vec3 p, vec3 a, vec3 b, float r0, float r1) {
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - mix(r0, r1, h);
}
float ell(vec3 p, vec3 r) {
  float k0 = length(p / r), k1 = length(p / (r * r));
  return k0 * (k0 - 1.0) / max(k1, 1e-4);
}
float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}
vec2 pick(vec2 a, float d, float m) { return d < a.x ? vec2(d, m) : a; }
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 film(vec3 c) {
  c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14);
  return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
}
