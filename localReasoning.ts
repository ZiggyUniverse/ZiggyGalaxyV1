import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

const branches = [
  [new THREE.Vector3(-1.72, 1.16, 0), new THREE.Vector3(1.65, 1.02, 0)],
  [new THREE.Vector3(1.55, 1.02, 0), new THREE.Vector3(-1.34, -1.03, 0)],
  [new THREE.Vector3(-1.42, -1.04, 0), new THREE.Vector3(1.72, -0.9, 0)],
] as const;

function FieldSkin() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 390;
  const cells = useMemo(() => Array.from({ length: count }, (_, index) => {
    const branch = index % branches.length;
    const start = branches[branch][0];
    const end = branches[branch][1];
    const progress = ((index * 47) % 389) / 388;
    const tangent = end.clone().sub(start).normalize();
    const normal = new THREE.Vector3(-tangent.y, tangent.x, 0);
    const width = 0.025 + (index % 7) * 0.006;
    const offset = (((index * 19) % 31) / 30 - 0.5) * width * 2.0;
    const point = start.clone().lerp(end, progress).add(normal.multiplyScalar(offset));
    const spike = index % 13 === 0;
    return { point, tangent, progress, width, spike, phase: index * 0.37 };
  }), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  const material = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#26134d',
    roughness: 0.66,
    metalness: 0.72,
    emissive: '#43118a',
    emissiveIntensity: 0.82,
    transparent: true,
    opacity: 0.84,
  }), []);

  useLayoutEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const time = clock.elapsedTime;
    cells.forEach((cell, index) => {
      const pulse = 1.0 + Math.sin(time * 1.9 + cell.phase) * 0.06;
      const jitter = Math.sin(time * 2.1 + cell.phase) * 0.006;
      dummy.position.copy(cell.point);
      dummy.position.z += jitter;
      dummy.rotation.set(cell.phase + time * 0.08, cell.phase * 0.7 - time * 0.06, cell.progress * 6.28);
      if (cell.spike) {
        dummy.position.addScaledVector(cell.tangent, Math.sin(cell.progress * 12.0 + time) * 0.018);
        dummy.scale.set(cell.width * 1.4, cell.width * 1.4, cell.width * (2.8 + 0.8 * Math.sin(time + cell.phase)));
      } else {
        dummy.scale.setScalar(cell.width * pulse);
      }
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={meshRef} args={[geometry, material, count]} frustumCulled={false} />;
}

function EyeEmergence() {
  const groupRef = useRef<THREE.Group>(null);
  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1, 2), []);
  const material = useMemo(() => new THREE.MeshBasicMaterial({
    color: '#55b9ed',
    transparent: true,
    opacity: 0.44,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }), []);
  useLayoutEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);
  useFrame(({ clock }) => {
    const group = groupRef.current;
    if (!group) return;
    const pulse = 0.72 + Math.sin(clock.elapsedTime * 2.6) * 0.16;
    group.scale.setScalar(pulse);
    group.rotation.y = clock.elapsedTime * 0.24;
    group.children.forEach((child, index) => {
      child.scale.setScalar(0.095 * (index === 0 ? 1.0 : 0.86));
    });
  });
  return <group ref={groupRef}>
    <mesh geometry={geometry} material={material} position={[-0.31, 0.36, 0.13]} scale={0.095} />
    <mesh geometry={geometry} material={material} position={[0.31, 0.36, 0.13]} scale={0.095} />
  </group>;
}

export default function EntitySkin() {
  return <><FieldSkin /><EyeEmergence /></>;
}