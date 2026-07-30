import { useThree, useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import GpuParticleField from '../graphics/GpuParticleField';
import EnergyField from '../graphics/EnergyField';
import EntitySkin from '../graphics/EntitySkin';
import { environmentVertex } from '../graphics/shaders';

function CosmicBackdrop() {
  const material = useRef<THREE.ShaderMaterial>(null);
  useFrame(({ clock }) => {
    if (material.current) material.current.uniforms.uTime.value = clock.elapsedTime;
  });
  return <mesh scale={[-1, 1, 1]}>
    <sphereGeometry args={[24, 48, 32]} />
    <shaderMaterial
      ref={material}
      vertexShader={environmentVertex}
      fragmentShader={`
        uniform float uTime;
        varying vec2 vUv;
        float hash21(vec2 point) { return fract(sin(dot(point, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 point) {
          vec2 cell = floor(point), local = fract(point);
          local = local * local * (3.0 - 2.0 * local);
          return mix(mix(hash21(cell), hash21(cell + vec2(1.0, 0.0)), local.x), mix(hash21(cell + vec2(0.0, 1.0)), hash21(cell + vec2(1.0, 1.0)), local.x), local.y);
        }
        void main() {
          vec2 point = (vUv - 0.5) * vec2(2.1, 1.0);
          float cloud = noise(point * 2.0 + vec2(uTime * 0.004, -uTime * 0.003));
          cloud = smoothstep(0.38, 0.72, cloud + noise(point * 4.0) * 0.24);
          float dust = smoothstep(0.52, 0.78, noise(point * 8.0 - vec2(uTime * 0.008, uTime * 0.005)));
          vec2 starPoint = point * 260.0;
          vec2 starCell = floor(starPoint);
          float starMask = step(0.9985, hash21(starCell));
          float star = starMask * smoothstep(0.32, 0.0, length(fract(starPoint) - 0.5));
          vec3 color = vec3(0.001, 0.001, 0.008);
          color += vec3(0.045, 0.008, 0.13) * cloud;
          color += vec3(0.008, 0.022, 0.08) * dust;
          color += vec3(0.34, 0.22, 0.82) * star;
          gl_FragColor = vec4(color, 1.0);
        }
      `}
      uniforms={{ uTime: { value: 0 } }}
      side={THREE.BackSide}
      depthWrite={false}
    />
  </mesh>;
}

function CameraRig() {
  const { camera } = useThree();
  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    camera.position.x = 0.16 * Math.sin(time * 0.055);
    camera.position.y = 0.08 * Math.cos(time * 0.047);
    camera.position.z = 6.35 + 0.08 * Math.sin(time * 0.07);
    camera.lookAt(0, 0.04, 0);
  });
  return null;
}

function DebrisField() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 96;
  const debris = useMemo(() => Array.from({ length: count }, (_, index) => ({
    angle: index * 2.39996,
    radius: 3.4 + (index % 12) * 0.32,
    height: ((index * 19) % 31) / 31 - 0.5,
    depth: ((index * 11) % 27) / 27 - 0.5,
    size: 0.012 + (index % 5) * 0.006,
    phase: index * 0.71,
  })), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1, 2), []);
  const material = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#43306b', roughness: 0.82, metalness: 0.18, emissive: '#32185f', emissiveIntensity: 0.42,
  }), []);

  useLayoutEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const time = clock.elapsedTime;
    debris.forEach((piece, index) => {
      const orbit = piece.angle + time * (0.006 + (index % 4) * 0.0015);
      const radius = piece.radius + Math.sin(time * 0.14 + piece.phase) * 0.08;
      dummy.position.set(
        Math.cos(orbit) * radius,
        piece.height * 2.4 + Math.sin(time * 0.17 + piece.phase) * 0.035,
        -1.2 + Math.sin(orbit) * radius * 0.5 + piece.depth * 1.2,
      );
      dummy.rotation.set(time * 0.12 + piece.phase, time * 0.09 + piece.phase * 0.7, piece.phase);
      dummy.scale.setScalar(piece.size * (1.0 + 0.12 * Math.sin(time + piece.phase)));
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={meshRef} args={[geometry, material, count]} frustumCulled={false} />;
}

export default function CosmicScene() {
  return <>
    <color attach="background" args={['#020108']} />
    <fog attach="fog" args={['#020108', 4.8, 12]} />
    <ambientLight intensity={0.12} color="#33205b" />
    <pointLight position={[0, 0.4, 2.2]} intensity={2.2} distance={8} color="#6540b8" />
    <CosmicBackdrop />
    <GpuParticleField />
    <EntitySkin />
    <EnergyField />
    <DebrisField />
    <CameraRig />
  </>;
}