import { useFrame } from '@react-three/fiber';
import { useMemo } from 'react';
import { Effect } from 'postprocessing';
import * as THREE from 'three';
import { guideFieldShader } from './GuideField';

const plasmaFragment = `
  uniform float uTime;
  uniform float uEnergy;
  ${guideFieldShader}
  float hash31(vec3 point) { return fract(sin(dot(point, vec3(17.1, 113.7, 41.9))) * 43758.5); }
  float noise3(vec3 point) {
    vec3 cell = floor(point), local = fract(point);
    local = local * local * (3.0 - 2.0 * local);
    float a = hash31(cell);
    float b = hash31(cell + vec3(1.0, 0.0, 0.0));
    float c = hash31(cell + vec3(0.0, 1.0, 0.0));
    float d = hash31(cell + vec3(1.0, 1.0, 0.0));
    float e = hash31(cell + vec3(0.0, 0.0, 1.0));
    float f = hash31(cell + vec3(1.0, 0.0, 1.0));
    float g = hash31(cell + vec3(0.0, 1.0, 1.0));
    float h = hash31(cell + vec3(1.0, 1.0, 1.0));
    return mix(mix(mix(a, b, local.x), mix(c, d, local.x), local.y), mix(mix(e, f, local.x), mix(g, h, local.x), local.y), local.z);
  }
  void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
    vec2 aspectUv = (uv - 0.5) * vec2(1.78, 1.0);
    vec3 rayOrigin = vec3(aspectUv * vec2(2.05, 1.36), 2.15);
    vec3 rayDirection = vec3(0.0, 0.0, -1.0);
    vec3 accumulated = vec3(0.0);
    float transmittance = 1.0;
    if (abs(aspectUv.x) > 1.42 || abs(aspectUv.y) > 0.82) {
      outputColor = inputColor;
      return;
    }
    float stepSize = 0.36;
    for (int stepIndex = 0; stepIndex < 10; stepIndex++) {
        float depth = float(stepIndex) * stepSize;
      vec3 samplePoint = rayOrigin + rayDirection * depth;
      vec3 tangent;
      float branch;
      float guideDistance = zGuideDistance(samplePoint, tangent, branch);
        if (guideDistance > 0.22) continue;
        float guideDensity = exp(-guideDistance * guideDistance * 80.0);
      float coherentNoise = noise3(samplePoint * 4.8 + vec3(uTime * 0.07, -uTime * 0.045, uTime * 0.08));
      float turbulence = 0.5 + 0.5 * sin(samplePoint.x * 5.0 + samplePoint.y * 7.0 + uTime * 0.5) * 0.28 + coherentNoise * 0.42;
      float wisps = smoothstep(0.34, 0.78, turbulence);
      float filamentNoise = 0.5 + 0.5 * sin(samplePoint.x * 18.0 + samplePoint.y * 23.0 + uTime * 0.24) * 0.35 + coherentNoise * 0.5;
      float filamentMask = smoothstep(0.68, 0.84, filamentNoise) * exp(-guideDistance * guideDistance * 110.0);
      float filamentPulse = 0.55 + 0.45 * sin(uTime * 2.3 + samplePoint.y * 9.0 + branch * 2.1);
      float arcNoise = 0.5 + 0.5 * sin(samplePoint.x * 31.0 - samplePoint.y * 27.0 - uTime * 0.7 + coherentNoise * 4.0);
      float arcBranches = smoothstep(0.76, 0.9, arcNoise) * smoothstep(0.34, 0.0, guideDistance);
      float arcFlash = pow(0.5 + 0.5 * sin(uTime * 7.0 + samplePoint.x * 17.0 + branch * 4.0), 8.0);
      float leftEye = exp(-length(samplePoint - vec3(-0.31, 0.36, 0.0)) * 34.0);
      float rightEye = exp(-length(samplePoint - vec3(0.31, 0.36, 0.0)) * 34.0);
      float eyeField = (leftEye + rightEye) * (0.65 + 0.35 * sin(uTime * 2.6));
      float innerCore = exp(-length(samplePoint * vec3(0.74, 0.58, 1.0)) * 4.2);
      float density = guideDensity * (0.12 + wisps * 0.58) * (0.6 + uEnergy * 0.34);
      vec3 emission = mix(vec3(0.025, 0.004, 0.08), vec3(0.19, 0.035, 0.52), wisps);
      emission += vec3(0.05, 0.13, 0.4) * pow(max(0.0, 1.0 - guideDistance * 2.0), 3.0);
      emission += vec3(0.22, 0.42, 1.0) * filamentMask * filamentPulse * (0.72 + uEnergy * 0.38);
      emission += vec3(0.48, 0.75, 1.0) * arcBranches * arcFlash * (0.3 + uEnergy);
      emission += vec3(0.36, 0.72, 1.0) * eyeField * (1.1 + uEnergy * 0.8);
      emission += vec3(0.18, 0.025, 0.5) * innerCore * (0.35 + uEnergy * 0.3);
      density += filamentMask * 0.16;
      density += arcBranches * arcFlash * 0.08 + eyeField * 0.12;
      float contribution = density * stepSize;
      accumulated += emission * contribution * transmittance;
      transmittance *= exp(-contribution * 1.05);
    }
    outputColor = vec4(inputColor.rgb + accumulated, max(inputColor.a, 1.0 - transmittance));
  }
`;

class PlasmaVolumeEffect extends Effect {
  constructor() {
    super('ZiggyRaymarchedPlasma', plasmaFragment, {
      uniforms: new Map([
        ['uTime', new THREE.Uniform(0)],
        ['uEnergy', new THREE.Uniform(0.82)],
      ]),
    });
  }
}

export default function PlasmaVolumePass() {
  const effect = useMemo(() => new PlasmaVolumeEffect(), []);
  useFrame(({ clock }) => {
    effect.uniforms.get('uTime')!.value = clock.elapsedTime;
    effect.uniforms.get('uEnergy')!.value = 0.8 + Math.sin(clock.elapsedTime * 1.2) * 0.12;
  });
  return <primitive object={effect} />;
}