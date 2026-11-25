import * as THREE from 'three';

export function initScene() {
  //  场景 
  const scene = new THREE.Scene();
  // 偏蓝色的雾（远处朦胧的暴风雨夜感）
  scene.fog = new THREE.FogExp2(0x0a1525, 0.008);

  //  相机 
  const camera = new THREE.PerspectiveCamera(
    60,                                   // FOV
    window.innerWidth / window.innerHeight,
    0.1,
    2000
  );
  camera.position.set(0, 5, 30);          // 初始站位
  camera.lookAt(0, 10, 0);

  //  渲染器 
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.1;    // 低曝光，把白天 HDRI 压成夜晚效果
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.appendChild(renderer.domElement);

  //  基础灯光 
  // 环境光：模拟天空整体散射（很暗，营造夜感）
  const ambient = new THREE.AmbientLight(0x404858, 0.3);
  scene.add(ambient);

  // 月光/天光（方向光）：从斜上方打下来一点冷光
  const moonLight = new THREE.DirectionalLight(0x8090a8, 0.4);
  moonLight.position.set(50, 100, 50);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.set(1024, 1024);
  moonLight.shadow.camera.near = 1;
  moonLight.shadow.camera.far = 300;
  moonLight.shadow.camera.left = -100;
  moonLight.shadow.camera.right = 100;
  moonLight.shadow.camera.top = 100;
  moonLight.shadow.camera.bottom = -100;
  scene.add(moonLight);

  //  时钟 
  const clock = new THREE.Clock();

  return { scene, camera, renderer, clock };
}
