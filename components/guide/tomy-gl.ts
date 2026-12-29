/**
 * Draws Tomy in 3D with one small WebGL shader and no 3D library.
 *
 * Tomy is built from soft shapes (a signed distance field): a brain-shaped
 * crown in the logo's red, burgundy and orange with its cream swirls, and
 * the logo's navy stem, which forks into two arms. Ray marching the shapes
 * in a fragment shader keeps the whole renderer to a few kilobytes, instead
 * of loading a 3D engine for one small character.
 */
import type { Pose } from '@/lib/guide/pose';

const VERTEX = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform float uYaw, uLean, uBob, uSquash, uArmL, uArmR, uBlink, uMouth, uGlow;
uniform vec2 uLook;

// Studytomy brand colours, as linear light.
const vec3 NAVY = vec3(0.0003, 0.029, 0.072);
const vec3 RED = vec3(0.665, 0.022, 0.020);
const vec3 PLUM = vec3(0.085, 0.012, 0.038);
const vec3 ORANGE = vec3(0.807, 0.112, 0.017);
const vec3 CREAM = vec3(1.0, 0.89, 0.80);
const vec3 BLUSH = vec3(1.0, 0.35, 0.25);

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
float sphere(vec3 p, float r) { return length(p) - r; }
float capsule(vec3 p, vec3 a, vec3 b, float ra, float rb) {
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - mix(ra, rb, h);
}

// Moves a point from the world into Tomy's own space.
vec3 local(vec3 p) {
  p.y -= uBob;
  p.y += 0.86;
  p.y /= uSquash;
  p.xz *= sqrt(uSquash);
  p.xy = rot(uLean) * p.xy;
  p.y -= 0.86;
  p.xz = rot(uYaw) * p.xz;
  return p;
}

float crown(vec3 p) {
  vec3 q = p; q.z *= 1.15;
  float d = sphere(q - vec3(0.0, 0.30, 0.02), 0.40);
  d = smin(d, sphere(q - vec3(-0.36, 0.44, 0.0), 0.27), 0.12);
  d = smin(d, sphere(q - vec3(-0.12, 0.64, -0.02), 0.27), 0.12);
  d = smin(d, sphere(q - vec3(0.18, 0.62, -0.02), 0.28), 0.12);
  d = smin(d, sphere(q - vec3(0.42, 0.38, 0.0), 0.25), 0.12);
  d = smin(d, sphere(q - vec3(-0.44, 0.18, 0.0), 0.20), 0.10);
  d = smin(d, sphere(q - vec3(0.40, 0.13, 0.02), 0.17), 0.10);
  return d / 1.15;
}

vec3 hand(float side, float a) {
  return vec3(0.0, -0.24, 0.0) + 0.40 * vec3(side * sin(a), -cos(a), 0.10);
}

float stem(vec3 p) {
  float d = capsule(p, vec3(0.0, 0.08, -0.02), vec3(0.03, -0.78, 0.0), 0.11, 0.06);
  vec3 hl = hand(-1.0, uArmL), hr = hand(1.0, uArmR);
  float arms = capsule(p, vec3(-0.04, -0.24, 0.0), hl, 0.05, 0.035);
  arms = min(arms, capsule(p, vec3(0.04, -0.24, 0.0), hr, 0.05, 0.035));
  arms = min(arms, sphere(p - hl, 0.062));
  arms = min(arms, sphere(p - hr, 0.062));
  d = smin(d, arms, 0.06);
  vec3 f = p - vec3(0.03, -0.83, 0.04); f.y *= 2.2;
  return smin(d, (length(f) - 0.15) / 2.2, 0.05);
}

const vec3 EYE_L = vec3(-0.16, 0.33, 0.29);
const vec3 EYE_R = vec3(0.16, 0.33, 0.29);

float eye(vec3 p, vec3 c, float r) {
  vec3 q = p - c; q.y /= max(uBlink, 0.08);
  return sphere(q, r) * max(uBlink, 0.08);
}
vec3 pupilAt(vec3 c) { return c + normalize(vec3(uLook * 0.55, 1.0)) * 0.075; }

// x: distance, y: 1 crown, 2 eye, 3 pupil, 4 stem.
vec2 map(vec3 w) {
  vec3 p = local(w);
  float c = crown(p), s = stem(p);
  vec2 res = vec2(smin(c, s, 0.05), c < s ? 1.0 : 4.0);
  float e = min(eye(p, EYE_L, 0.125), eye(p, EYE_R, 0.125));
  if (e < res.x) res = vec2(e, 2.0);
  float u = min(eye(p, pupilAt(EYE_L), 0.065), eye(p, pupilAt(EYE_R), 0.065));
  if (u < res.x) res = vec2(u, 3.0);
  return res;
}

vec3 normalAt(vec3 p) {
  const vec2 k = vec2(1.0, -1.0);
  const float h = 0.0015;
  return normalize(
    k.xyy * map(p + k.xyy * h).x + k.yyx * map(p + k.yyx * h).x +
    k.yxy * map(p + k.yxy * h).x + k.xxx * map(p + k.xxx * h).x);
}

float occlusion(vec3 p, vec3 n) {
  float o = 0.0;
  for (int i = 1; i <= 3; i++) {
    float h = 0.04 * float(i);
    o += (h - map(p + n * h).x) * (1.0 / float(i));
  }
  return clamp(1.0 - 2.5 * o, 0.0, 1.0);
}

vec3 colour(vec3 w, float m, out float gloss, out float shine) {
  vec3 p = local(w);
  gloss = 40.0; shine = 0.35;
  if (m < 1.5) {
    gloss = 48.0; shine = 0.45;
    // Red on the left, a plum lobe on top in the middle, orange on the right.
    vec3 c = mix(RED, ORANGE, smoothstep(-0.05, 0.22, p.x));
    float plum = (1.0 - smoothstep(0.08, 0.26, abs(p.x + 0.04))) * smoothstep(0.40, 0.60, p.y);
    c = mix(c, PLUM, 0.92 * plum);
    float face = (1.0 - smoothstep(0.26, 0.34, abs(p.x))) *
      (1.0 - smoothstep(0.44, 0.52, p.y)) * smoothstep(0.05, 0.25, p.z);
    float swirl = sin((p.x + 0.6 * p.y) * 14.0 + 1.6 * sin(p.y * 9.0 + p.x * 3.0));
    c = mix(c, CREAM, 0.85 * smoothstep(0.86, 0.96, swirl) * (1.0 - face));
    float cheek = min(length(p.xy - vec2(-0.27, 0.20)), length(p.xy - vec2(0.27, 0.20)));
    c = mix(c, BLUSH, 0.55 * (1.0 - smoothstep(0.03, 0.085, cheek)) * step(0.2, p.z));
    if (p.z > 0.2) {
      vec2 mp = p.xy - vec2(0.0, 0.15);
      float open = 0.012 + 0.055 * uMouth;
      if (uMouth > 0.12 && length(mp / vec2(0.075, open)) < 1.0) {
        c = mix(vec3(0.06, 0.0, 0.01), vec3(0.75, 0.12, 0.10), smoothstep(0.1, 0.9, -mp.y / open));
        gloss = 10.0; shine = 0.05;
      } else if (uMouth <= 0.12 && abs(length(p.xy - vec2(0.0, 0.25)) - 0.105) < 0.017 &&
                 p.y < 0.185 && abs(p.x) < 0.08) {
        c = NAVY;
      }
    }
    return c;
  }
  if (m < 2.5) { gloss = 90.0; shine = 0.6; return vec3(0.92, 0.94, 0.96); }
  if (m < 3.5) { gloss = 140.0; shine = 0.9; return NAVY * 0.5; }
  gloss = 28.0; shine = 0.3;
  return NAVY * 1.6;
}

void main() {
  vec2 uv = (gl_FragCoord.xy * 2.0 - uRes) / uRes.y;
  vec3 ro = vec3(0.0, 0.0, 3.4);
  vec3 rd = normalize(vec3(uv, -3.0));
  float px = 2.0 / (uRes.y * 3.0);

  // Only march where Tomy can be.
  vec3 oc = ro - vec3(0.0, 0.05, 0.0);
  float b = dot(oc, rd), c = dot(oc, oc) - 1.69, disc = b * b - c;
  float t = disc > 0.0 ? max(-b - sqrt(disc), 0.0) : 1e3;
  float tEnd = disc > 0.0 ? -b + sqrt(disc) : 0.0;
  float edge = 1e3, tEdge = t, m = 0.0;
  bool hit = false;
  for (int i = 0; i < 72; i++) {
    if (t > tEnd) break;
    vec2 h = map(ro + rd * t);
    float cover = h.x / (px * t);
    if (cover < edge) { edge = cover; tEdge = t; m = h.y; }
    if (h.x < 0.0008 * t) { hit = true; m = h.y; break; }
    t += h.x * 0.9;
  }

  vec4 outColour = vec4(0.0);
  // A soft shadow on the ground, smaller when Tomy hops.
  if (rd.y < 0.0) {
    float tg = (-0.93 - ro.y) / rd.y;
    vec3 g = ro + rd * tg;
    float spread = length(g.xz / vec2(0.42, 0.20)) * (1.0 + uBob * 2.5);
    float a = 0.26 * (1.0 - smoothstep(0.25, 1.0, spread)) * (1.0 - clamp(uBob * 2.5, 0.0, 0.6));
    outColour = vec4(vec3(0.0), a);
  }

  float alpha = hit ? 1.0 : clamp(1.0 - edge, 0.0, 1.0);
  if (alpha > 0.0) {
    float td = hit ? t : tEdge;
    vec3 p = ro + rd * td;
    vec3 n = normalAt(p);
    float gloss, shine;
    vec3 base = colour(p, m, gloss, shine);
    vec3 key = normalize(vec3(0.55, 0.75, 0.65));
    float diffuse = clamp(dot(n, key), 0.0, 1.0);
    float fill = clamp(dot(n, normalize(vec3(-0.7, 0.2, 0.4))), 0.0, 1.0);
    float sky = 0.5 + 0.5 * n.y;
    float rim = pow(1.0 - clamp(dot(n, -rd), 0.0, 1.0), 3.0);
    float spec = pow(clamp(dot(n, normalize(key - rd)), 0.0, 1.0), gloss) * shine;
    float ao = occlusion(p, n);
    vec3 col = base * (0.95 * diffuse + 0.22 * fill * vec3(0.65, 0.8, 1.0) + 0.28 * sky * ao);
    float warm = m > 3.5 ? 0.25 : 1.0;
    col += spec * ao + rim * ao * vec3(1.0, 0.62, 0.42) * (0.3 + 0.7 * uGlow * warm);
    col += uGlow * warm * 0.12 * ORANGE;
    col = pow(col / (1.0 + col * 0.15), vec3(1.0 / 2.2));
    // Pre-multiplied, over the ground shadow.
    outColour = vec4(col * alpha, alpha) + outColour * (1.0 - alpha);
  }
  gl_FragColor = outColour;
}
`;

const UNIFORMS = [
  'uRes',
  'uYaw',
  'uLean',
  'uBob',
  'uSquash',
  'uArmL',
  'uArmR',
  'uBlink',
  'uMouth',
  'uGlow',
  'uLook',
] as const;

export interface TomyRenderer {
  draw(pose: Pose): void;
  /** Matches the drawing buffer to the canvas's size on screen. */
  resize(): void;
  destroy(): void;
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/** Returns null when the browser can't draw Tomy in 3D. */
export function createTomyRenderer(
  canvas: HTMLCanvasElement,
): TomyRenderer | null {
  let gl: WebGLRenderingContext | null = null;
  try {
    gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    });
  } catch {
    gl = null;
  }
  if (!gl) return null;
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const position = gl.getAttribLocation(program, 'aPos');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const at = Object.fromEntries(
    UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)]),
  ) as Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;

  const context = gl;
  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    context.viewport(0, 0, width, height);
  };
  resize();

  return {
    resize,
    draw(pose) {
      if (context.isContextLost()) return;
      context.uniform2f(at.uRes, canvas.width, canvas.height);
      context.uniform1f(at.uYaw, pose.yaw);
      context.uniform1f(at.uLean, pose.lean);
      context.uniform1f(at.uBob, pose.bob);
      context.uniform1f(at.uSquash, pose.squash);
      context.uniform1f(at.uArmL, pose.armL);
      context.uniform1f(at.uArmR, pose.armR);
      context.uniform1f(at.uBlink, pose.blink);
      context.uniform1f(at.uMouth, pose.mouth);
      context.uniform1f(at.uGlow, pose.glow);
      context.uniform2f(at.uLook, pose.lookX, pose.lookY);
      context.clearColor(0, 0, 0, 0);
      context.clear(context.COLOR_BUFFER_BIT);
      context.drawArrays(context.TRIANGLES, 0, 3);
    },
    destroy() {
      context.deleteBuffer(buffer);
      context.deleteProgram(program);
      context.deleteShader(vertex);
      context.deleteShader(fragment);
      context.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
