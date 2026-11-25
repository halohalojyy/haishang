import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const MODEL_PATH = './assets/models/cargo_ship.glb';

export async function loadCargoShip(scene) {
  let ship = null;

  try {
    const loader = new GLTFLoader();
    const gltf = await loader.loadAsync(MODEL_PATH);
    ship = gltf.scene;

    ship.scale.set(1.5, 1.5, 1.5);        
    ship.position.set(300, 0, 300);    
    ship.rotation.y = Math.PI * 5 / 4;   

    ship.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    scene.add(ship);
    console.log(' 货船加载完成');
  } catch (err) {
    console.warn(' 货船模型未找到，使用占位长方体。');
    ship = new THREE.Mesh(
      new THREE.BoxGeometry(20, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0x444444, roughness: 0.9 })
    );
    ship.position.set(300, 2, 300);
    ship.castShadow = true;
    ship.receiveShadow = true;
    scene.add(ship);
  }

  // 记录初始位置用于摇晃计算
  const initialY = ship.position.y;
  const initialZ = ship.position.z;

  return {
    ship,
    update(elapsed) {
      // 上下浮动（海浪起伏）
      ship.position.y = initialY + Math.sin(elapsed * 0.8) * 0.4;

      // 左右摇晃（船身横摇）
      ship.rotation.z = Math.sin(elapsed * 0.6) * 0.05;

      // 前后俯仰（船头起伏）
      ship.rotation.x = Math.sin(elapsed * 0.9) * 0.03;

      // 缓慢横向移动（看起来在航行）
      ship.position.z = initialZ + Math.sin(elapsed * 0.05) * 80;
    }
  };
}