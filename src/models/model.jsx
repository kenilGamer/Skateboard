import { useGLTF } from '@react-three/drei'
import { useMemo } from 'react'
import * as THREE from 'three'

export function Model({ color = '#ff0000', scale = 1.0, roughness, metalness, ...props }) {
  const { nodes, materials } = useGLTF('/skate-create-1.glb')
  
  // Create tinted materials based on the selected color
  const tintedMaterials = useMemo(() => {
    const tint = new THREE.Color(color);
    const tinted = {};

    Object.keys(materials).forEach((key) => {
      const original = materials[key];
      const cloned = original.clone();

      if (cloned.color) cloned.color.multiply(tint);
      if (roughness !== undefined) cloned.roughness = roughness;
      if (metalness !== undefined) cloned.metalness = metalness;

      tinted[key] = cloned;
    });

    return tinted;
  }, [color, materials, roughness, metalness])
  
  return (
    <group {...props} rotation={[0,0, Math.PI / 2]} scale={[scale, scale, scale]} dispose={null}>
      <mesh
        castShadow
        receiveShadow
        geometry={nodes.top_ply001.geometry}
        material={tintedMaterials['Maple ply']}
        position={[-0.642, -0.102, 2.037]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[1.219, 1, 0.924]}
      />
      <mesh
        castShadow
        receiveShadow
        geometry={nodes['graphic-noholes'].geometry}
        material={tintedMaterials.Graphic}
        position={[0.1, 0.006, -1.221]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[1.231, 0.998, 0.941]}
      />
      <mesh
        castShadow
        receiveShadow
        geometry={nodes.bottom_ply001.geometry}
        material={tintedMaterials['Maple ply.003']}
        position={[0.07, 0.02, -0.4]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[1.215, 1, 0.923]}
      />
      <mesh
        castShadow
        receiveShadow
        geometry={nodes.grip001.geometry}
        material={tintedMaterials['Grip.001']}
        position={[0.676, -0.099, -1.878]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[1.218, 0.99, 0.935]}
      />
      <mesh
        castShadow
        receiveShadow
        geometry={nodes.bottom_ply002.geometry}
        material={tintedMaterials['Maple ply.011']}
        position={[0.102, 0.02, -0.163]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[1.216, 1, 0.923]}
      />
      <mesh
        castShadow
        receiveShadow
        geometry={nodes.bottom_ply003.geometry}
        material={tintedMaterials['Maple ply.012']}
        position={[0.106, 0.019, 0.006]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[1.217, 0.999, 0.922]}
      />
      <mesh
        castShadow
        receiveShadow
        geometry={nodes.bottom_ply004.geometry}
        material={tintedMaterials['Maple ply.013']}
        position={[0.12, 0.019, 0.16]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[1.218, 0.999, 0.922]}
      />
      <mesh
        castShadow
        receiveShadow
        geometry={nodes.bottom_ply005.geometry}
        material={tintedMaterials['Maple ply.014']}
        position={[0.13, 0.02, 0.361]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[1.218, 1, 0.923]}
      />
      <mesh
        castShadow
        receiveShadow
        geometry={nodes.bottom_ply006.geometry}
        material={tintedMaterials['Maple ply.015']}
        position={[0.137, 0.02, 0.503]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[1.219, 1, 0.923]}
      />
      <mesh
        castShadow
        receiveShadow
        geometry={nodes.graphic002.geometry}
        material={tintedMaterials['Graphic.001']}
        position={[0.1, 0.006, -1.221]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[1.231, 0.998, 0.941]}
      />
    </group>
  )
}

useGLTF.preload('/skate-create-1.glb')

