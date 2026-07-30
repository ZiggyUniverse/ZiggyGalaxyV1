export const fullscreenVertex = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const voidFragment = `
  uniform float uTime;
  uniform vec2 uResolution;
  varying vec2 vUv;
  float hash21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  float fbm(vec2 p) {
    float value = 0.0, amplitude = 0.5;
    for (int i = 0; i < 6; i++) { value += noise(p) * amplitude; p = p * 2.03 + vec2(4.1, 8.7); amplitude *= 0.5; }
    return value;
  }
  void main() {
    vec2 uv = (vUv - 0.5) * vec2(uResolution.x / uResolution.y, 1.0);
    float cloud = fbm(uv * 1.55 + vec2(uTime * 0.008, -uTime * 0.004));
    float wisps = fbm(uv * 3.8 + vec2(-uTime * 0.018, uTime * 0.01));
    float stars = step(0.997, hash21(floor(uv * 180.0)));
    vec3 color = vec3(0.003, 0.002, 0.014);
    color += vec3(0.16, 0.025, 0.28) * smoothstep(0.42, 0.82, cloud) * 0.55;
    color += vec3(0.03, 0.06, 0.2) * smoothstep(0.5, 0.88, wisps) * 0.38;
    color += vec3(0.65, 0.4, 1.0) * stars * (0.5 + 0.5 * sin(uTime * 2.0 + uv.x * 10.0));
    gl_FragColor = vec4(color, 1.0);
  }
`;

export const simulationFragment = `
  uniform sampler2D uState;
  uniform float uTime;
  uniform float uDelta;
  in vec2 vUv;
  out vec4 fragColor;
  /* GUIDE_FIELD */
  float hash21(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 951.17); }
  float noise3(vec3 point) {
    vec3 cell = floor(point), local = fract(point);
    local = local * local * (3.0 - 2.0 * local);
    return mix(mix(mix(hash21(cell.xy + vec2(0.0, 0.0) + vec2(cell.z)), hash21(cell.xy + vec2(1.0, 0.0) + vec2(cell.z)), local.x), mix(hash21(cell.xy + vec2(0.0, 1.0) + vec2(cell.z)), hash21(cell.xy + vec2(1.0, 1.0) + vec2(cell.z)), local.x), local.y), mix(mix(hash21(cell.xy + vec2(0.0, 0.0) + vec2(cell.z + 17.0)), hash21(cell.xy + vec2(1.0, 0.0) + vec2(cell.z + 17.0)), local.x), mix(hash21(cell.xy + vec2(0.0, 1.0) + vec2(cell.z + 17.0)), hash21(cell.xy + vec2(1.0, 1.0) + vec2(cell.z + 17.0)), local.x), local.y), local.z);
  }
  vec3 curlNoise(vec3 point) {
    float e = 0.08;
    float x1 = noise3(point + vec3(e, 0.0, 0.0));
    float x2 = noise3(point - vec3(e, 0.0, 0.0));
    float y1 = noise3(point + vec3(0.0, e, 0.0));
    float y2 = noise3(point - vec3(0.0, e, 0.0));
    float z1 = noise3(point + vec3(0.0, 0.0, e));
    float z2 = noise3(point - vec3(0.0, 0.0, e));
    return normalize(vec3(y1 - y2, z1 - z2, x1 - x2) + vec3(0.0001));
  }
  void main() {
    vec4 state = texture(uState, vUv);
    vec3 position = state.xyz;
    float life = state.w;
    vec3 guideTangent;
    float branch;
    float guideDistance = zGuideDistance(position, guideTangent, branch);
    vec3 flow = curlNoise(position * 1.7 + vec3(uTime * 0.04, -uTime * 0.025, uTime * 0.03));
    vec3 guideNormal = normalize(-position + vec3(0.0, 0.0, position.z * 2.0));
    vec3 guidedFlow = guideTangent * (0.22 + branch * 0.035) + normalize(guideNormal + vec3(0.0001)) * (0.11 + guideDistance * 0.16);
    position += normalize(mix(guidedFlow, flow, 0.28) + vec3(0.0001)) * uDelta * (0.34 + 0.16 * sin(uTime + life * 9.0));
    position += (guideTangent * (0.12 + branch * 0.02) - (position - vec3(position.x, position.y, 0.0)) * 0.08) * uDelta;
    life -= uDelta * (0.08 + hash21(vUv) * 0.06);
    if (life < 0.0 || length(position) > 3.8) {
      float seed = hash21(vUv + floor(uTime * 0.04));
      float branchSeed = floor(seed * 3.0);
      float branchProgress = fract(seed * 17.0);
      if (branchSeed < 1.0) position = mix(vec3(-1.72, 1.16, 0.0), vec3(1.65, 1.02, 0.0), branchProgress);
      else if (branchSeed < 2.0) position = mix(vec3(1.55, 1.02, 0.0), vec3(-1.34, -1.03, 0.0), branchProgress);
      else position = mix(vec3(-1.42, -1.04, 0.0), vec3(1.72, -0.9, 0.0), branchProgress);
      position.z = (fract(seed * 31.0) - 0.5) * 0.32;
      life = 0.75 + seed * 0.25;
    }
    fragColor = vec4(position, life);
  }
`;

export const particleVertex = `
  uniform sampler2D uState;
  uniform float uSize;
  uniform float uTime;
  out float vLife;
  void main() {
    float index = float(gl_InstanceID);
    float side = 32.0;
    vec2 uv = (vec2(mod(index, side), floor(index / side)) + 0.5) / side;
    vec4 state = texture(uState, uv);
    vec3 transformed = position * (0.35 + state.w * 0.9) + state.xyz;
    vLife = state.w;
    vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const particleFragment = `
  in float vLife;
  out vec4 fragColor;
  void main() {
    vec3 ember = mix(vec3(0.16, 0.04, 0.5), vec3(0.55, 0.2, 1.0), vLife);
    float glow = 0.35 + vLife * 0.9;
    fragColor = vec4(ember * glow, glow * 0.7);
  }
`;

export const energyVertex = `
  uniform float uTime;
  uniform float uEnergy;
  varying vec3 vNormal;
  varying vec3 vWorld;
  void main() {
    vec3 displaced = position + normal * (0.025 + 0.012 * sin(position.y * 18.0 + uTime * 2.0) * uEnergy);
    vNormal = normalize(normalMatrix * normal);
    vec4 world = modelMatrix * vec4(displaced, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const energyFragment = `
  uniform float uTime;
  uniform float uEnergy;
  varying vec3 vNormal;
  varying vec3 vWorld;
  float hash31(vec3 p) { return fract(sin(dot(p, vec3(17.1, 113.7, 41.9))) * 43758.5); }
  float noise(vec3 p) {
    vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash31(i), hash31(i + vec3(1, 0, 0)), f.x), mix(hash31(i + vec3(0, 1, 0)), hash31(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(hash31(i + vec3(0, 0, 1)), hash31(i + vec3(1, 0, 1)), f.x), mix(hash31(i + vec3(0, 1, 1)), hash31(i + vec3(1, 1, 1)), f.x), f.y), f.z);
  }
  void main() {
    float field = noise(vWorld * 4.2 + vec3(0.0, uTime * 0.35, 0.0));
    float filament = smoothstep(0.58, 0.76, noise(vWorld * 10.0 - vec3(uTime * 0.25)));
    float facing = max(dot(normalize(vNormal), normalize(vec3(-0.4, 0.65, 1.0))), 0.0);
    float eyeLeft = exp(-length(vWorld - vec3(-0.28, 0.34, 0.34)) * 18.0);
    float eyeRight = exp(-length(vWorld - vec3(0.28, 0.34, 0.34)) * 18.0);
    float eyePulse = (eyeLeft + eyeRight) * (0.72 + 0.28 * sin(uTime * 2.8));
    vec3 violet = vec3(0.12, 0.025, 0.3) + vec3(0.25, 0.08, 0.9) * field;
    violet += vec3(0.45, 0.14, 1.0) * filament * (0.5 + uEnergy);
    violet += vec3(0.2, 0.08, 0.4) * facing;
    violet += vec3(0.55, 0.82, 1.0) * eyePulse * (0.65 + uEnergy);
    gl_FragColor = vec4(violet, 0.92);
  }
`;

export const volumeFragment = `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv - 0.5;
    float distanceFromCenter = length(p * vec2(1.0, 1.8));
    float ray = smoothstep(0.52, 0.02, distanceFromCenter);
    float pulse = 0.72 + 0.28 * sin(uTime * 1.7 + p.y * 8.0);
    gl_FragColor = vec4(vec3(0.24, 0.05, 0.65) * ray * pulse, ray * 0.18);
  }
`;

export const environmentVertex = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;