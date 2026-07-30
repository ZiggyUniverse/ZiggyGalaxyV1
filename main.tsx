import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { particleFragment, particleVertex, simulationFragment } from './shaders';
import { guideFieldShader } from './GuideField';

const SIDE = 32;
const COUNT = SIDE * SIDE;

function createStateTexture() {
  const data = new Float32Array(COUNT * 4);
  const branches = [
    [[-1.72, 1.16], [1.65, 1.02]],
    [[1.55, 1.02], [-1.34, -1.03]],
    [[-1.42, -1.04], [1.72, -0.9]],
  ] as const;
  for (let index = 0; index < COUNT; index += 1) {
    const offset = index * 4;
    const branch = index % branches.length;
    const progress = ((index * 37) % COUNT) / COUNT;
    const [start, end] = branches[branch];
    const spread = ((index * 17) % 23) / 23 - 0.5;
    data[offset] = start[0] + (end[0] - start[0]) * progress + spread * 0.18;
    data[offset + 1] = start[1] + (end[1] - start[1]) * progress + spread * 0.18;
    data[offset + 2] = spread * 0.35;
    data[offset + 3] = 0.35 + (index % 17) / 25;
  }
  const texture = new THREE.DataTexture(data, SIDE, SIDE, THREE.RGBAFormat, THREE.FloatType);
  texture.needsUpdate = true;
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  return texture;
}

export default function GpuParticleField() {
  const { gl } = useThree();
  const simulationScene = useMemo(() => new THREE.Scene(), []);
  const simulationCamera = useMemo(() => new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), []);
  const targets = useMemo(() => [0, 1].map(() => new THREE.WebGLRenderTarget(SIDE, SIDE, {
    type: THREE.FloatType,
    format: THREE.RGBAFormat,
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    depthBuffer: false,
    stencilBuffer: false,
  })), []);
  const simulationMaterial = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: `out vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: simulationFragment.replace('/* GUIDE_FIELD */', guideFieldShader),
    uniforms: { uState: { value: createStateTexture() }, uTime: { value: 0 }, uDelta: { value: 0 } },
    glslVersion: THREE.GLSL3,
  }), []);
  const initialState = useMemo(() => simulationMaterial.uniforms.uState.value as THREE.Texture, [simulationMaterial]);
  const particleRef = useRef<THREE.InstancedMesh>(null);
  const particleMaterial = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: particleVertex,
    fragmentShader: particleFragment,
    uniforms: { uState: { value: targets[0].texture }, uSize: { value: 1 }, uTime: { value: 0 } },
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    glslVersion: THREE.GLSL3,
  }), [targets]);
  const quad = useMemo(() => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), simulationMaterial);
    simulationScene.add(mesh);
    return mesh;
  }, [simulationMaterial, simulationScene]);

  useEffect(() => {
    const mesh = particleRef.current;
    if (!mesh) return;
    simulationMaterial.uniforms.uState.value = initialState;
    gl.setRenderTarget(targets[0]);
    gl.render(simulationScene, simulationCamera);
    gl.setRenderTarget(null);
    const identity = new THREE.Matrix4();
    for (let index = 0; index < COUNT; index += 1) mesh.setMatrixAt(index, identity);
    mesh.instanceMatrix.needsUpdate = true;
    return () => {
      targets.forEach(target => target.dispose());
      simulationMaterial.dispose();
      particleMaterial.dispose();
      quad.geometry.dispose();
    };
  }, [gl, initialState, particleMaterial, quad, simulationCamera, simulationMaterial, simulationScene, targets]);

  useFrame(({ clock }, delta) => {
    const current = targets[0];
    const next = targets[1];
    simulationMaterial.uniforms.uState.value = current.texture;
    simulationMaterial.uniforms.uTime.value = clock.elapsedTime;
    simulationMaterial.uniforms.uDelta.value = Math.min(delta, 0.033);
    gl.setRenderTarget(next);
    gl.render(simulationScene, simulationCamera);
    gl.setRenderTarget(null);
    targets.reverse();
    particleMaterial.uniforms.uState.value = next.texture;
    particleMaterial.uniforms.uTime.value = clock.elapsedTime;
  });

  return <instancedMesh ref={particleRef} args={[new THREE.SphereGeometry(0.012, 12, 8), particleMaterial, COUNT]} frustumCulled={false} />;
}