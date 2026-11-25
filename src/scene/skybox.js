import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

const HDRI_PATH = './assets/hdri/storm_sky.hdr';

export function initSkybox(scene, renderer) {
  return new Promise((resolve, reject) => {
    new RGBELoader().load(
      HDRI_PATH,
      (texture) => {
        texture.mapping = THREE.EquirectangularReflectionMapping;

        // 1. 当背景天空盒
        scene.background = texture;

        // 2. 当环境贴图 
        scene.environment = texture;

        console.log('HDRI 加载完成');
        resolve(texture);
      },
      undefined,
      (err) => {
        scene.background = new THREE.Color(0x0a1525);
        resolve(null);   // 不阻塞后续流程
      }
    );
  });
}
