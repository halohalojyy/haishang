import * as THREE from 'three';
import { Water } from 'three/addons/objects/Water.js';

const WATER_NORMALS_PATH = './assets/textures/waternormals.jpg';


export function initWater(scene) {
  // 一块超大的平面当海面
  const waterGeometry = new THREE.PlaneGeometry(20000, 20000);

  // 加载法线贴图（让水面有波纹细节）
  const normals = new THREE.TextureLoader().load(
    WATER_NORMALS_PATH,
    (tex) => { tex.wrapS = tex.wrapT = THREE.RepeatWrapping; },
    undefined,
    () => console.warn('缺少 waternormals.jpg。')
  );

  const water = new Water(waterGeometry, {
    textureWidth: 512,                    
    textureHeight: 512,
    waterNormals: normals,
    sunDirection: new THREE.Vector3(0.3, 0.5, 0.2).normalize(),
    sunColor: 0x404858,  
    waterColor: 0x0a1828, 
    distortionScale: 4.0, 
    fog: scene.fog !== undefined
  });

  water.rotation.x = -Math.PI / 2;    
  water.position.y = 0;            

  scene.add(water);
  console.log(' 水面 + 倒影初始化完成');
  return water;
}
