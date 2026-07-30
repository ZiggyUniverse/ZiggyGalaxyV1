import { useEffect, useRef } from 'react';

type Telemetry = {
  thought: number;
  speech: number;
  memory: number;
  execution: number;
  confidence: number;
  risk: number;
  load: number;
  activeAgents: number;
  event: string;
};

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const number = (value: unknown, fallback = 0) => typeof value === 'number' && Number.isFinite(value) ? value : fallback;
const percent = (value: unknown, fallback = 0) => clamp(number(value, fallback) / 100);
// Eye-glow blob centers derived from pixel analysis (scripts/analyze_ziggy.py:
// brightness threshold + connected-component centroid of each solid, bright,
// upper-half blob). The socket ellipse is sized generously beyond the glow
// itself so it also covers the dark eye-socket ring around each glow, per
// the "use dark eye sockets as guide" requirement.
const EYE_RX = 0.034;
const EYE_RY = 0.027;
const referencePoints = {
  eyes: [
    { x: 0.452, y: 0.351, rotation: -0.16 },
    { x: 0.540, y: 0.349, rotation: 0.16 },
  ],
  halo: { x: 0.493, y: 0.118 },
};

// The three visible forehead sigils are the exact light-source anchors. The
// first is high, the second is mid, and the lowest is bass.
const hieroglyphPoints = [
  { x: 0.499, y: 0.293 },
  { x: 0.499, y: 0.338 },
  { x: 0.499, y: 0.380 },
];

// Ziggy's silhouette, redefined as the WHOLE ENTITY: every significant
// bright, glow-outlined region found by scripts/analyze_ziggy.py (perceptual
// luminance threshold at the 93rd percentile, connected-component analysis)
// rather than a single hand-traced centerline. Each part is one contiguous
// bright blob traced into its own closed polygon (angular radial-max boundary
// sampling from its own local centroid); all parts breathe together in sync
// so the whole entity moves as one body. `tip` on each part is the boundary
// point farthest from the WHOLE-ENTITY center (not the part's own centroid),
// which reliably lands on the true outward-pointing extremity (horn tips,
// halo crown, spike points) instead of an arbitrary interior bulge.
type BodyPart = { name: string; tip: { x: number; y: number }; points: Array<{ x: number; y: number }> };
const bodyParts: BodyPart[] = [
  {
    name: 'halo',
    tip: { x: 0.4867, y: 0.0727 },
    points: [{ x: 0.4305, y: 0.1037 }, { x: 0.4305, y: 0.0995 }, { x: 0.4375, y: 0.0912 }, { x: 0.4477, y: 0.0843 }, { x: 0.4570, y: 0.0806 }, { x: 0.4648, y: 0.0782 }, { x: 0.4701, y: 0.0759 }, { x: 0.4750, y: 0.0750 }, { x: 0.4794, y: 0.0745 }, { x: 0.4833, y: 0.0736 }, { x: 0.4867, y: 0.0727 }, { x: 0.4904, y: 0.0741 }, { x: 0.4966, y: 0.0741 }, { x: 0.5000, y: 0.0741 }, { x: 0.5036, y: 0.0741 }, { x: 0.5078, y: 0.0736 }, { x: 0.5122, y: 0.0736 }, { x: 0.5180, y: 0.0745 }, { x: 0.5247, y: 0.0755 }, { x: 0.5323, y: 0.0782 }, { x: 0.5437, y: 0.0810 }, { x: 0.5578, y: 0.0875 }, { x: 0.5687, y: 0.0926 }, { x: 0.5685, y: 0.1009 }, { x: 0.5508, y: 0.1190 }, { x: 0.5271, y: 0.1264 }, { x: 0.5130, y: 0.1278 }, { x: 0.4977, y: 0.1222 }, { x: 0.4977, y: 0.1236 }, { x: 0.4990, y: 0.1273 }, { x: 0.4984, y: 0.1282 }, { x: 0.4979, y: 0.1287 }, { x: 0.4977, y: 0.1356 }, { x: 0.4971, y: 0.1380 }, { x: 0.4958, y: 0.1458 }, { x: 0.4948, y: 0.1556 }, { x: 0.4906, y: 0.1583 }, { x: 0.4896, y: 0.1625 }, { x: 0.4878, y: 0.1505 }, { x: 0.4771, y: 0.1690 }, { x: 0.4562, y: 0.2074 }, { x: 0.4562, y: 0.2042 }, { x: 0.4628, y: 0.1727 }, { x: 0.4839, y: 0.1310 }, { x: 0.4813, y: 0.1273 }, { x: 0.4755, y: 0.1269 }, { x: 0.4664, y: 0.1245 }, { x: 0.4477, y: 0.1185 }],
  },
  {
    name: 'rightUpper',
    tip: { x: 0.6727, y: 0.1171 },
    points: [{ x: 0.5445, y: 0.2032 }, { x: 0.5466, y: 0.2009 }, { x: 0.5602, y: 0.1819 }, { x: 0.5826, y: 0.1866 }, { x: 0.5982, y: 0.1819 }, { x: 0.6128, y: 0.1685 }, { x: 0.6135, y: 0.1667 }, { x: 0.6299, y: 0.1727 }, { x: 0.6391, y: 0.1736 }, { x: 0.6469, y: 0.1611 }, { x: 0.6479, y: 0.1639 }, { x: 0.6661, y: 0.1514 }, { x: 0.6727, y: 0.1171 }, { x: 0.6820, y: 0.1685 }, { x: 0.6990, y: 0.1560 }, { x: 0.7099, y: 0.1444 }, { x: 0.6997, y: 0.1829 }, { x: 0.6984, y: 0.2060 }, { x: 0.6966, y: 0.2273 }, { x: 0.7701, y: 0.2144 }, { x: 0.7669, y: 0.2185 }, { x: 0.7156, y: 0.2597 }, { x: 0.7026, y: 0.2787 }, { x: 0.6935, y: 0.2861 }, { x: 0.6883, y: 0.3051 }, { x: 0.6935, y: 0.3222 }, { x: 0.6937, y: 0.3241 }, { x: 0.6818, y: 0.3356 }, { x: 0.6813, y: 0.3356 }, { x: 0.6672, y: 0.3347 }, { x: 0.6646, y: 0.3481 }, { x: 0.6646, y: 0.3523 }, { x: 0.6542, y: 0.3648 }, { x: 0.6477, y: 0.3954 }, { x: 0.6385, y: 0.3968 }, { x: 0.6354, y: 0.4000 }, { x: 0.6049, y: 0.4583 }, { x: 0.5854, y: 0.4778 }, { x: 0.5656, y: 0.4694 }, { x: 0.5625, y: 0.4671 }],
  },
  {
    name: 'leftUpper',
    tip: { x: 0.3664, y: 0.1431 },
    points: [{ x: 0.3430, y: 0.2958 }, { x: 0.3401, y: 0.2894 }, { x: 0.2781, y: 0.2375 }, { x: 0.2784, y: 0.2375 }, { x: 0.3052, y: 0.2324 }, { x: 0.3117, y: 0.2292 }, { x: 0.3276, y: 0.2361 }, { x: 0.3464, y: 0.2602 }, { x: 0.3461, y: 0.2426 }, { x: 0.3534, y: 0.2333 }, { x: 0.3534, y: 0.2329 }, { x: 0.3591, y: 0.2375 }, { x: 0.3664, y: 0.1431 }, { x: 0.3740, y: 0.1606 }, { x: 0.3883, y: 0.1764 }, { x: 0.4062, y: 0.1676 }, { x: 0.4237, y: 0.1606 }, { x: 0.4315, y: 0.1583 }, { x: 0.3729, y: 0.2838 }, { x: 0.4380, y: 0.3977 }, { x: 0.4344, y: 0.4134 }, { x: 0.4188, y: 0.3986 }, { x: 0.4018, y: 0.4023 }, { x: 0.3893, y: 0.4042 }, { x: 0.3878, y: 0.4046 }, { x: 0.3719, y: 0.4079 }, { x: 0.3638, y: 0.4264 }, { x: 0.3604, y: 0.4292 }, { x: 0.3443, y: 0.4287 }, { x: 0.3302, y: 0.4556 }, { x: 0.3299, y: 0.4440 }, { x: 0.3286, y: 0.3981 }, { x: 0.3354, y: 0.3648 }, { x: 0.3411, y: 0.3310 }, { x: 0.3365, y: 0.3343 }, { x: 0.3383, y: 0.3218 }, { x: 0.3253, y: 0.3199 }, { x: 0.3253, y: 0.3181 }, { x: 0.3445, y: 0.3046 }],
  },
  {
    name: 'core',
    tip: { x: 0.2917, y: 0.9014 },
    points: [{ x: 0.3594, y: 0.6671 }, { x: 0.3633, y: 0.6588 }, { x: 0.3815, y: 0.6403 }, { x: 0.3826, y: 0.6380 }, { x: 0.3878, y: 0.6148 }, { x: 0.3909, y: 0.6023 }, { x: 0.3953, y: 0.5907 }, { x: 0.3977, y: 0.5856 }, { x: 0.4068, y: 0.5722 }, { x: 0.4141, y: 0.5597 }, { x: 0.4193, y: 0.5569 }, { x: 0.4318, y: 0.5556 }, { x: 0.4417, y: 0.5444 }, { x: 0.4589, y: 0.4968 }, { x: 0.4956, y: 0.4019 }, { x: 0.5232, y: 0.3944 }, { x: 0.5289, y: 0.3972 }, { x: 0.5581, y: 0.4338 }, { x: 0.5578, y: 0.4519 }, { x: 0.5398, y: 0.8176 }, { x: 0.5352, y: 0.8241 }, { x: 0.4961, y: 0.8208 }, { x: 0.4906, y: 0.8412 }, { x: 0.4826, y: 0.8306 }, { x: 0.4659, y: 0.8208 }, { x: 0.4464, y: 0.8269 }, { x: 0.4346, y: 0.8440 }, { x: 0.4320, y: 0.8389 }, { x: 0.4086, y: 0.8338 }, { x: 0.3937, y: 0.8403 }, { x: 0.3747, y: 0.8519 }, { x: 0.3474, y: 0.8755 }, { x: 0.3156, y: 0.8824 }, { x: 0.2917, y: 0.9014 }, { x: 0.2940, y: 0.8630 }, { x: 0.3039, y: 0.7995 }, { x: 0.3180, y: 0.7588 }, { x: 0.3344, y: 0.7213 }, { x: 0.3591, y: 0.6898 }],
  },
  {
    name: 'coreBridge',
    tip: { x: 0.5297, y: 0.5829 },
    points: [{ x: 0.5385, y: 0.5505 }, { x: 0.5437, y: 0.5491 }, { x: 0.5437, y: 0.5481 }, { x: 0.5443, y: 0.5472 }, { x: 0.5443, y: 0.5463 }, { x: 0.5443, y: 0.5458 }, { x: 0.5445, y: 0.5444 }, { x: 0.5451, y: 0.5444 }, { x: 0.5458, y: 0.5444 }, { x: 0.5464, y: 0.5444 }, { x: 0.5469, y: 0.5444 }, { x: 0.5474, y: 0.5426 }, { x: 0.5484, y: 0.5394 }, { x: 0.5508, y: 0.5282 }, { x: 0.5557, y: 0.5153 }, { x: 0.5612, y: 0.5065 }, { x: 0.5602, y: 0.5125 }, { x: 0.5628, y: 0.5167 }, { x: 0.5607, y: 0.5296 }, { x: 0.5599, y: 0.5343 }, { x: 0.5565, y: 0.5417 }, { x: 0.5563, y: 0.5444 }, { x: 0.5570, y: 0.5477 }, { x: 0.5570, y: 0.5486 }, { x: 0.5555, y: 0.5509 }, { x: 0.5547, y: 0.5532 }, { x: 0.5542, y: 0.5551 }, { x: 0.5565, y: 0.5593 }, { x: 0.5565, y: 0.5597 }, { x: 0.5549, y: 0.5606 }, { x: 0.5536, y: 0.5616 }, { x: 0.5523, y: 0.5630 }, { x: 0.5516, y: 0.5644 }, { x: 0.5500, y: 0.5662 }, { x: 0.5495, y: 0.5676 }, { x: 0.5487, y: 0.5676 }, { x: 0.5469, y: 0.5676 }, { x: 0.5448, y: 0.5699 }, { x: 0.5422, y: 0.5745 }, { x: 0.5396, y: 0.5759 }, { x: 0.5354, y: 0.5792 }, { x: 0.5297, y: 0.5829 }, { x: 0.5294, y: 0.5829 }, { x: 0.5305, y: 0.5736 }, { x: 0.5393, y: 0.5588 }, { x: 0.5385, y: 0.5551 }, { x: 0.5385, y: 0.5546 }, { x: 0.5385, y: 0.5523 }],
  },
  {
    name: 'lowerRightSpike',
    tip: { x: 0.6286, y: 0.8139 },
    points: [{ x: 0.4938, y: 0.6648 }, { x: 0.4935, y: 0.6546 }, { x: 0.5036, y: 0.6310 }, { x: 0.5081, y: 0.6208 }, { x: 0.5185, y: 0.6051 }, { x: 0.5828, y: 0.6588 }, { x: 0.5815, y: 0.6532 }, { x: 0.5831, y: 0.6417 }, { x: 0.5849, y: 0.6431 }, { x: 0.5906, y: 0.6505 }, { x: 0.5948, y: 0.6565 }, { x: 0.5992, y: 0.6569 }, { x: 0.6018, y: 0.6532 }, { x: 0.6044, y: 0.6537 }, { x: 0.6078, y: 0.6505 }, { x: 0.6083, y: 0.6505 }, { x: 0.6237, y: 0.6310 }, { x: 0.6323, y: 0.6171 }, { x: 0.6810, y: 0.5704 }, { x: 0.6802, y: 0.5778 }, { x: 0.6753, y: 0.6102 }, { x: 0.6708, y: 0.6356 }, { x: 0.6708, y: 0.6542 }, { x: 0.6635, y: 0.6731 }, { x: 0.6648, y: 0.7014 }, { x: 0.6615, y: 0.7028 }, { x: 0.6568, y: 0.7162 }, { x: 0.6654, y: 0.7556 }, { x: 0.6651, y: 0.7560 }, { x: 0.6513, y: 0.7593 }, { x: 0.6461, y: 0.7819 }, { x: 0.6451, y: 0.8005 }, { x: 0.6286, y: 0.8139 }, { x: 0.6284, y: 0.8139 }, { x: 0.6172, y: 0.8111 }, { x: 0.5497, y: 0.7134 }, { x: 0.5128, y: 0.7134 }, { x: 0.5078, y: 0.6884 }],
  },
  {
    name: 'lowerExtension',
    tip: { x: 0.5508, y: 0.8815 },
    points: [{ x: 0.5802, y: 0.8380 }, { x: 0.5839, y: 0.8380 }, { x: 0.5839, y: 0.8375 }, { x: 0.5844, y: 0.8370 }, { x: 0.5844, y: 0.8366 }, { x: 0.5844, y: 0.8361 }, { x: 0.5846, y: 0.8361 }, { x: 0.5849, y: 0.8361 }, { x: 0.5852, y: 0.8361 }, { x: 0.5852, y: 0.8245 }, { x: 0.5862, y: 0.8227 }, { x: 0.5872, y: 0.8255 }, { x: 0.5883, y: 0.8264 }, { x: 0.5893, y: 0.8264 }, { x: 0.6042, y: 0.7944 }, { x: 0.6042, y: 0.7958 }, { x: 0.6083, y: 0.8074 }, { x: 0.6094, y: 0.8079 }, { x: 0.6096, y: 0.8153 }, { x: 0.6195, y: 0.8181 }, { x: 0.6172, y: 0.8241 }, { x: 0.6044, y: 0.8347 }, { x: 0.6026, y: 0.8394 }, { x: 0.5938, y: 0.8412 }, { x: 0.5932, y: 0.8426 }, { x: 0.5922, y: 0.8454 }, { x: 0.5922, y: 0.8458 }, { x: 0.5911, y: 0.8468 }, { x: 0.5901, y: 0.8472 }, { x: 0.5891, y: 0.8481 }, { x: 0.5880, y: 0.8486 }, { x: 0.5878, y: 0.8486 }, { x: 0.5867, y: 0.8486 }, { x: 0.5859, y: 0.8468 }, { x: 0.5849, y: 0.8468 }, { x: 0.5844, y: 0.8468 }, { x: 0.5839, y: 0.8468 }, { x: 0.5799, y: 0.8565 }, { x: 0.5776, y: 0.8583 }, { x: 0.5716, y: 0.8639 }, { x: 0.5628, y: 0.8699 }, { x: 0.5508, y: 0.8815 }, { x: 0.5521, y: 0.8727 }, { x: 0.5576, y: 0.8593 }, { x: 0.5599, y: 0.8509 }, { x: 0.5602, y: 0.8421 }],
  },
];

const partByName = (name: string) => bodyParts.find(p => p.name === name)!;
// Outward energy-wisp anchors, using each part's algorithmically-derived tip.
const tipAnchors = {
  leftHorn: partByName('leftUpper').tip,
  rightHorn: partByName('rightUpper').tip,
  lowerRightSpike: partByName('lowerRightSpike').tip,
  lowerLeftTip: partByName('core').tip,
};

const bodyCentroid = bodyParts.reduce(
  (acc, part) => {
    const partCentroid = part.points.reduce(
      (a, p) => ({ x: a.x + p.x / part.points.length, y: a.y + p.y / part.points.length }),
      { x: 0, y: 0 },
    );
    return { x: acc.x + partCentroid.x / bodyParts.length, y: acc.y + partCentroid.y / bodyParts.length };
  },
  { x: 0, y: 0 },
);

function smoothClosedSubpath(ctx: CanvasRenderingContext2D, points: Array<{ x: number; y: number }>) {
  if (points.length < 3) return;
  const midpoint = (a: { x: number; y: number }, b: { x: number; y: number }) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const start = midpoint(points[points.length - 1], points[0]);
  ctx.moveTo(start.x, start.y);
  for (let i = 0; i < points.length; i += 1) {
    const next = points[(i + 1) % points.length];
    const mid = midpoint(points[i], next);
    ctx.quadraticCurveTo(points[i].x, points[i].y, mid.x, mid.y);
  }
  ctx.closePath();
}

function smoothClosedPath(ctx: CanvasRenderingContext2D, points: Array<{ x: number; y: number }>) {
  ctx.beginPath();
  smoothClosedSubpath(ctx, points);
}

function hslToRgb(hue: number, saturation: number, lightness: number) {
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const section = hue / 60;
  const x = chroma * (1 - Math.abs((section % 2) - 1));
  const match = lightness - chroma / 2;
  const [red, green, blue] = section < 1 ? [chroma, x, 0] : section < 2 ? [x, chroma, 0] : section < 3 ? [0, chroma, x] : section < 4 ? [0, x, chroma] : section < 5 ? [x, 0, chroma] : [chroma, 0, x];
  return [Math.round((red + match) * 255), Math.round((green + match) * 255), Math.round((blue + match) * 255)];
}

function readTelemetry(payloads: any[]): Telemetry {
  const [state = {}, system = {}, agents = {}, status = {}] = payloads;
  const cognitive = state.cognitive_state || state.cognitiveState || state;
  return {
    thought: percent(cognitive.thought_energy, 55),
    speech: percent(cognitive.speech_activity, status.mode === 'speaking' ? 65 : 0),
    memory: percent(cognitive.memory_activity, 35),
    execution: percent(cognitive.execution_activity, 25),
    confidence: percent(cognitive.confidence, 50),
    risk: percent(cognitive.risk_level, 0),
    load: clamp(number(system.cpuLoad, number(system.load, 0.1))),
    activeAgents: number(agents.active, 0),
    event: String(cognitive.last_event || status.last_event || ''),
  };
}

export default function ReferenceTelemetryOverlay() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const masterImageRef = useRef<HTMLImageElement | null>(null);
  const telemetryRef = useRef<Telemetry>(readTelemetry([]));
  const previousEventRef = useRef('');
  const impulseRef = useRef(0);
  const audioEqRef = useRef({ active: false, bass: 0, mid: 0, high: 0, volume: 0, bpm: 90 });
  const idleRef = useRef({ breath: 0, last: 0, nextBlink: 0, blinkStart: 0, blinkDuration: 170, seed: Math.random() * 1000 });

  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      try {
        const responses = await Promise.all([
          fetch('/api/agent/state'),
          fetch('/api/telemetry'),
          fetch('/api/agents/telemetry'),
          fetch('/api/ziggy/status'),
        ]);
        const payloads = await Promise.all(responses.map(async response => response.ok ? response.json() : {}));
        if (!cancelled) {
          const next = readTelemetry(payloads);
          if (next.event && next.event !== previousEventRef.current) {
            impulseRef.current = clamp(0.42 + next.execution * 0.5 + next.speech * 0.35, 0, 1.4);
            previousEventRef.current = next.event;
          }
          telemetryRef.current = next;
        }
      } catch {
        // The reference remains exact and the compositor remains quiet without live telemetry.
      }
    };
    refresh();
    const poll = window.setInterval(refresh, 2800);
    return () => { cancelled = true; window.clearInterval(poll); };
  }, []);

  useEffect(() => {
    const handleAudioEq = (event: Event) => {
      const detail = (event as CustomEvent<Partial<typeof audioEqRef.current>>).detail;
      audioEqRef.current = {
        active: Boolean(detail?.active),
        bass: clamp(number(detail?.bass)),
        mid: clamp(number(detail?.mid)),
        high: clamp(number(detail?.high)),
        volume: clamp(number(detail?.volume)),
        bpm: clamp(number(detail?.bpm, 90), 90, 170),
      };
    };
    window.addEventListener('ziggy:audio-eq', handleAudioEq);
    return () => window.removeEventListener('ziggy:audio-eq', handleAudioEq);
  }, []);

  useEffect(() => {
    const handleVoice = (event: Event) => {
      const signal = (event as CustomEvent<{ phase?: string }>).detail;
      if (signal?.phase === 'speaking' || signal?.phase === 'listening' || signal?.phase === 'audio') impulseRef.current = signal.phase === 'audio' ? 0.65 : 0.9;
      if (signal?.phase === 'error') impulseRef.current = 0.35;
    };
    window.addEventListener('ziggy:voice', handleVoice);
    return () => window.removeEventListener('ziggy:voice', handleVoice);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    let frame = 0;
    let width = 1;
    let height = 1;
    const masterImage = new Image();
    masterImage.decoding = 'async';
    masterImage.src = '/reference/ziggy-master.jpg';
    masterImageRef.current = masterImage;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    const debugMask = new URLSearchParams(window.location.search).get('debugMask') === '1';

    const draw = () => {
      const telemetry = telemetryRef.current;
      const audioEq = audioEqRef.current;
      const energy = clamp(telemetry.thought * 0.28 + telemetry.speech * 0.22 + telemetry.memory * 0.16 + telemetry.execution * 0.2 + telemetry.confidence * 0.14 + telemetry.load * 0.18, 0, 1.3);
      const eventImpulse = impulseRef.current;
      impulseRef.current *= 0.972;
      context.clearRect(0, 0, width, height);

      const imageAspect = 16 / 9;
      const viewportAspect = width / Math.max(1, height);
      const scale = viewportAspect > imageAspect ? width / (1920) : height / (1080);
      const imageWidth = 1920 * scale;
      const imageHeight = 1080 * scale;
      const offsetX = (width - imageWidth) * 0.5;
      const offsetY = (height - imageHeight) * 0.5;
      const point = (x: number, y: number) => ({ x: offsetX + x * imageWidth, y: offsetY + y * imageHeight });
      const idle = idleRef.current;
      const now = performance.now();
      const delta = idle.last ? Math.min(48, now - idle.last) : 16;
      idle.last = now;
      idle.breath += delta * (0.0018 + telemetry.thought * 0.0008 + telemetry.speech * 0.0005);
      if (!idle.nextBlink) idle.nextBlink = now + 2800 + Math.random() * 5400;
      if (now >= idle.nextBlink) {
        idle.blinkStart = now;
        idle.blinkDuration = 130 + Math.random() * 120;
        idle.nextBlink = now + 3600 + Math.random() * 7200 - telemetry.speech * 1200;
      }
      const blinkProgress = idle.blinkStart ? (now - idle.blinkStart) / idle.blinkDuration : 2;
      const blink = blinkProgress >= 0 && blinkProgress <= 1 ? Math.sin(blinkProgress * Math.PI) : 0;
      // Subtle, non-repeating breathing drift. Kept small so the masked crop
      // never travels far enough to expose a seam against the static image.
      const breathAmplitudeX = 1.0 + telemetry.execution * 1.3;
      const breathAmplitudeY = 0.8 + telemetry.thought * 1.1;
      const breathX = Math.sin(idle.breath * 1.37 + idle.seed) * breathAmplitudeX
        + Math.sin(idle.breath * 0.51 + idle.seed * 1.9) * breathAmplitudeX * 0.4;
      const breathY = Math.sin(idle.breath * 0.83 + idle.seed * 0.7) * breathAmplitudeY
        + Math.sin(idle.breath * 0.29 + idle.seed * 2.3) * breathAmplitudeY * 0.35;
      const breathScale = 1.006 + Math.sin(idle.breath * 1.11 + idle.seed * 0.31) * (0.0018 + energy * 0.0014);

      const drawMaskedImage = (path: (ctx: CanvasRenderingContext2D) => void, dx: number, dy: number, imageScale: number, alpha = 1) => {
        if (!masterImage.complete || !masterImage.naturalWidth) return;
        context.save();
        path(context);
        context.clip();
        context.globalAlpha = alpha;
        const scaledWidth = imageWidth * imageScale;
        const scaledHeight = imageHeight * imageScale;
        context.drawImage(masterImage, offsetX + dx - (scaledWidth - imageWidth) * 0.5, offsetY + dy - (scaledHeight - imageHeight) * 0.5, scaledWidth, scaledHeight);
        context.restore();
      };

      const bodyMask = (ctx: CanvasRenderingContext2D) => {
        // Union of every body-part subpath so the whole entity (halo, both
        // upper horns, core, core bridge, lower-right spike, lower
        // extension) is masked and breathes together as one body.
        ctx.beginPath();
        bodyParts.forEach(part => smoothClosedSubpath(ctx, part.points.map(p => point(p.x, p.y))));
      };
      drawMaskedImage(bodyMask, breathX, breathY, breathScale, 1);

      if (blink > 0.02 && masterImage.complete && masterImage.naturalWidth) {
        const closeEye = (eye: { x: number; y: number; rotation: number }) => {
          const eyeWidth = imageWidth * EYE_RX;
          const eyeHeight = imageHeight * EYE_RY;
          const cropX = (eye.x - eyeWidth) / imageWidth * masterImage.naturalWidth;
          const cropY = (eye.y - eyeHeight) / imageHeight * masterImage.naturalHeight;
          const cropWidth = eyeWidth * 2 / imageWidth * masterImage.naturalWidth;
          const cropHeight = eyeHeight * 2 / imageHeight * masterImage.naturalHeight;
          const closedHeight = cropHeight * (1 - blink * 0.84);
          context.save();
          context.beginPath();
          context.ellipse(eye.x, eye.y, eyeWidth, eyeHeight, eye.rotation, 0, Math.PI * 2);
          context.clip();
          context.translate(eye.x, eye.y);
          context.rotate(eye.rotation);
          context.translate(-eye.x, -eye.y);
          context.globalAlpha = 0.96;
          context.drawImage(masterImage, cropX, cropY, cropWidth, cropHeight, eye.x - eyeWidth, eye.y - closedHeight * 0.5, eyeWidth * 2, closedHeight);
          context.restore();
          context.save();
          context.globalCompositeOperation = 'screen';
          context.strokeStyle = `rgba(190, 105, 255, ${0.08 + blink * 0.16})`;
          context.lineWidth = Math.max(0.6, imageWidth * 0.001);
          context.translate(eye.x, eye.y);
          context.rotate(eye.rotation);
          context.translate(-eye.x, -eye.y);
          context.beginPath();
          context.moveTo(eye.x - eyeWidth * 0.78, eye.y);
          context.quadraticCurveTo(eye.x, eye.y + eyeHeight * (0.14 + blink * 0.12), eye.x + eyeWidth * 0.78, eye.y);
          context.stroke();
          context.restore();
        };
        referencePoints.eyes.forEach((eye) => closeEye({ ...point(eye.x, eye.y), rotation: eye.rotation }));
      }

      const halo = point(referencePoints.halo.x, referencePoints.halo.y);
      const leftEye = point(referencePoints.eyes[0].x, referencePoints.eyes[0].y);
      const rightEye = point(referencePoints.eyes[1].x, referencePoints.eyes[1].y);
      const body = point(bodyCentroid.x, bodyCentroid.y);
      const leftHorn = point(tipAnchors.leftHorn.x, tipAnchors.leftHorn.y);
      const rightHorn = point(tipAnchors.rightHorn.x, tipAnchors.rightHorn.y);
      const lowerRightSpike = point(tipAnchors.lowerRightSpike.x, tipAnchors.lowerRightSpike.y);
      const lowerLeftTip = point(tipAnchors.lowerLeftTip.x, tipAnchors.lowerLeftTip.y);
      const haloPulse = 0.16 + telemetry.confidence * 0.18 + eventImpulse * 0.2;
      const eyePulse = 0.1 + telemetry.speech * 0.24 + telemetry.thought * 0.14 + eventImpulse * 0.24;

      const glow = (at: { x: number; y: number }, radius: number, color: string, alpha: number) => {
        const gradient = context.createRadialGradient(at.x, at.y, 0, at.x, at.y, radius);
        const opacity = clamp(alpha, 0, 1);
        const withAlpha = (value: string, amount: number) => value.startsWith('rgb(')
          ? value.replace('rgb(', 'rgba(').replace(')', `, ${amount})`)
          : `${value}${Math.round(amount * 255).toString(16).padStart(2, '0')}`;
        gradient.addColorStop(0, withAlpha(color, opacity));
        gradient.addColorStop(1, withAlpha(color, 0));
        context.fillStyle = gradient;
        context.fillRect(at.x - radius, at.y - radius, radius * 2, radius * 2);
      };

      context.globalCompositeOperation = 'screen';
      glow(leftEye, 30 + eyePulse * 12, '#8d36ff', eyePulse);
      glow(rightEye, 30 + eyePulse * 12, '#8d36ff', eyePulse);
      glow(halo, 68 + haloPulse * 30, '#a232ff', haloPulse * 0.68);
      glow(body, 130 + energy * 42, '#5917d9', energy * 0.08 + telemetry.execution * 0.1);
      glow(leftHorn, 70 + eventImpulse * 40, '#9a35ff', eventImpulse * 0.12 + telemetry.confidence * 0.04);
      glow(rightHorn, 70 + eventImpulse * 40, '#9a35ff', eventImpulse * 0.12 + telemetry.confidence * 0.04);
      glow(lowerRightSpike, 80 + telemetry.execution * 34, '#7b26ef', telemetry.execution * 0.08);
      glow(lowerLeftTip, 90 + telemetry.risk * 34, '#491a9b', telemetry.risk * 0.07);

      // The three lights sit behind the three forehead symbols. Brightness is
      // the measured RMS volume; each light's height is its frequency band.
      const tempoHue = 250 - ((audioEq.bpm - 90) / 80) * 250;
      const [tempoRed, tempoGreen, tempoBlue] = hslToRgb((tempoHue + 360) % 360, 1, 0.68);
      const [tempoWhiteRed, tempoWhiteGreen, tempoWhiteBlue] = hslToRgb((tempoHue + 360) % 360, 1, 0.92);
      const tempoColor = `rgb(${tempoRed}, ${tempoGreen}, ${tempoBlue})`;
      const tempoWhiteColor = `rgb(${tempoWhiteRed}, ${tempoWhiteGreen}, ${tempoWhiteBlue})`;
      const eqBands = [audioEq.high, audioEq.mid, audioEq.bass];
      hieroglyphPoints.forEach((glyphFraction, index) => {
        const glyphPoint = point(glyphFraction.x, glyphFraction.y);
        const bandEnergy = eqBands[index];
        const volumeBrightness = audioEq.active ? 0.12 + audioEq.volume * 0.88 : 0.06;
        const glyphAlpha = clamp(volumeBrightness * (0.26 + bandEnergy * 0.9), 0.04, 1);
        const radius = imageWidth * (0.009 + bandEnergy * 0.018 + volumeBrightness * 0.008);
        glow(glyphPoint, radius, tempoColor, glyphAlpha);
        glow(glyphPoint, radius * 0.38, tempoWhiteColor, glyphAlpha * 0.9);
      });

      context.globalCompositeOperation = 'lighter';
      // Short flares anchored exactly at each traced spike tip, extending
      // outward along that spike's own radial direction only — never a
      // free-floating arc disconnected from the artwork.
      const drawTipFlare = (tip: { x: number; y: number }, seed: number, strength: number) => {
        const dirX = tip.x - width * 0.5;
        const dirY = tip.y - height * 0.5;
        const dirLength = Math.max(1, Math.hypot(dirX, dirY));
        const ux = dirX / dirLength;
        const uy = dirY / dirLength;
        const nx = -uy;
        const ny = ux;
        const flicker = 0.5 + 0.5 * Math.sin(idle.breath * (1.6 + seed * 0.21) + idle.seed * seed);
        const flareLength = (12 + telemetry.execution * 30 + eventImpulse * 26) * strength * (0.6 + flicker * 0.4);
        const wobble = Math.sin(idle.breath * (2.1 + seed * 0.17) + idle.seed * (seed + 1)) * (2.2 + telemetry.execution * 3.4);
        const midX = tip.x + ux * flareLength * 0.5 + nx * wobble * 0.6;
        const midY = tip.y + uy * flareLength * 0.5 + ny * wobble * 0.6;
        const endX = tip.x + ux * flareLength + nx * wobble;
        const endY = tip.y + uy * flareLength + ny * wobble;
        const gradient = context.createLinearGradient(tip.x, tip.y, endX, endY);
        const baseAlpha = clamp(0.16 + telemetry.execution * 0.22 + eventImpulse * 0.3, 0, 0.85);
        gradient.addColorStop(0, `rgba(226, 176, 255, ${baseAlpha})`);
        gradient.addColorStop(1, 'rgba(226, 176, 255, 0)');
        context.strokeStyle = gradient;
        context.lineWidth = 0.6 + telemetry.execution * 1.1 + eventImpulse * 0.8;
        context.beginPath();
        context.moveTo(tip.x, tip.y);
        context.quadraticCurveTo(midX, midY, endX, endY);
        context.stroke();
      };
      drawTipFlare(leftHorn, 1, 0.85);
      drawTipFlare(rightHorn, 2, 0.95);
      drawTipFlare(lowerRightSpike, 3, 0.8);
      drawTipFlare(lowerLeftTip, 4, 1.0);

      if (eventImpulse > 0.025) {
        const eventSeed = previousEventRef.current.split('').reduce((sum, character) => sum + character.charCodeAt(0), 0);
        const regionPoints = [leftHorn, rightHorn, body, lowerRightSpike, lowerLeftTip];
        const sparkCount = Math.ceil(4 + eventImpulse * 12);
        context.fillStyle = `rgba(220, 171, 255, ${0.18 + eventImpulse * 0.3})`;
        for (let spark = 0; spark < sparkCount; spark += 1) {
          const region = regionPoints[(eventSeed + spark * 7) % regionPoints.length];
          const angle = ((eventSeed * (spark + 3)) % 628) / 100;
          const radius = (8 + ((eventSeed + spark * 31) % 52)) * (0.7 + eventImpulse);
          const x = region.x + Math.cos(angle) * radius;
          const y = region.y + Math.sin(angle) * radius;
          const size = 0.8 + ((eventSeed + spark * 11) % 18) / 10;
          context.fillRect(x - size * 0.5, y - size * 0.5, size, size);
        }
      }

      context.globalCompositeOperation = 'source-over';

      if (debugMask) {
        context.save();
        context.lineWidth = 1.5;
        context.strokeStyle = '#00ff6a';
        bodyParts.forEach((part) => {
          smoothClosedPath(context, part.points.map(p => point(p.x, p.y)));
          context.stroke();
        });
        context.strokeStyle = '#ffe600';
        referencePoints.eyes.forEach((eye) => {
          const p = point(eye.x, eye.y);
          context.beginPath();
          context.ellipse(p.x, p.y, imageWidth * EYE_RX, imageHeight * EYE_RY, eye.rotation, 0, Math.PI * 2);
          context.stroke();
        });
        context.strokeStyle = '#00d9ff';
        context.strokeStyle = '#3b9bff';
        context.fillStyle = '#ff3b3b';
        [leftHorn, rightHorn, lowerRightSpike, lowerLeftTip].forEach((tip) => {
          context.beginPath();
          context.arc(tip.x, tip.y, 5, 0, Math.PI * 2);
          context.fill();
        });
        context.strokeStyle = '#ff33e0';
        hieroglyphPoints.forEach((glyphFraction) => {
          const p = point(glyphFraction.x, glyphFraction.y);
          context.beginPath();
          context.arc(p.x, p.y, 10, 0, Math.PI * 2);
          context.stroke();
        });
        context.restore();
      }

      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', resize); };
  }, []);

  return <canvas ref={canvasRef} className="reference-telemetry-overlay" aria-hidden="true" />;
}