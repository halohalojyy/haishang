import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const MODEL_PATH = './assets/models/rocks.glb';

export async function loadTerrain(scene) {
  try {
    const loader = new GLTFLoader();
    const gltf = await loader.loadAsync(MODEL_PATH);
    const rocks = gltf.scene;
    rocks.scale.set(167, 167, 167);          
    rocks.position.set(0, 0, 0);      

    rocks.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    scene.add(rocks);
    console.log('礁石模型加载完成');
    return rocks;
  } catch (err) {
    console.warn('礁石模型未找到，使用占位平台。把 rocks.glb 放到 assets/models/');
    // 占位用的圆盘
    const placeholder = new THREE.Mesh(
      new THREE.CylinderGeometry(12, 15, 4, 32),
      new THREE.MeshStandardMaterial({ color: 0x4a4a4a, roughness: 0.95 })
    );
    placeholder.position.y = -1;
    placeholder.receiveShadow = true;
    placeholder.castShadow = true;
    scene.add(placeholder);
    return placeholder;
  }
}
