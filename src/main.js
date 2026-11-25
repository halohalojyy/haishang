import * as THREE from 'three';

import { initScene } from './scene/setup.js';
import { initSkybox } from './scene/skybox.js';
import { initWater } from './scene/water.js';
import { loadLighthouse } from './scene/lighthouse.js';
import { loadCargoShip } from './scene/ship.js';
import { loadTerrain } from './scene/terrain.js';
import { loadExtraModels } from './scene/models.js';
import { initRain } from './effects/rain.js';
import { initLightning } from './effects/lightning.js';
import { initSounds } from './audio/sounds.js';
import { initControls } from './controls/firstPerson.js';

const loadingEl = document.getElementById('loading');
const startScreen = document.getElementById('start-screen');

async function main() {
  // 1. 场景基础
  const { scene, camera, renderer, clock } = initScene();

  // 2. 天空盒
  loadingEl.textContent = '加载天空盒...';
  await initSkybox(scene, renderer);

  // 3. 地形（礁石）
  loadingEl.textContent = '加载礁石...';
  await loadTerrain(scene);

  // 4. 水面
  loadingEl.textContent = '初始化水面...';
  const water = initWater(scene);

  // 5. 灯塔, 船
  loadingEl.textContent = '加载灯塔...';
  const lighthouse = await loadLighthouse(scene);

  loadingEl.textContent = '加载货船...';
  const cargoShip = await loadCargoShip(scene);
  // 6. 装饰模型
  loadingEl.textContent = '加载装饰模型...';
  const extras = await loadExtraModels(scene);

  // 7. 特效
  const rain = initRain(scene, camera);
  const lightning = initLightning(scene, camera);

  // 8. 音效
  const sounds = initSounds(camera);

  // 9. 控制器
  const controls = initControls(camera, renderer);

  // 10. 启动按钮（浏览器要求用户交互后才能播放音频）
  // 第一次点击：隐藏启动页 ，启动音效
  startScreen.addEventListener('click', () => {
  startScreen.style.display = 'none';
  controls.lock();
  sounds.startAll();
 }, { once: true });

// 之后任何时候点击画面：重新锁定鼠标
renderer.domElement.addEventListener('click', () => {
  controls.lock();
});

  loadingEl.classList.add('hidden');

  // 在 animate() 之前加：
const boxHelpers = [];
window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyG') {
    if (boxHelpers.length === 0) {
      scene.traverse((obj) => {
        if (obj.isMesh) {
          const helper = new THREE.BoxHelper(obj, 0x00ff00);
          scene.add(helper);
          boxHelpers.push(helper);
        }
      });
    } else {
      boxHelpers.forEach(h => scene.remove(h));
      boxHelpers.length = 0;
    }
  }
});

  // 主循环
  function animate() {
    const delta = clock.getDelta();
    const elapsed = clock.getElapsedTime();

    // 水面波纹动画
    if (water?.material?.uniforms?.time) {
      water.material.uniforms.time.value += delta;
    }

    // 灯塔光柱旋转
    lighthouse?.update?.(elapsed);

    cargoShip?.update?.(elapsed);

    // 装饰模型动画（如海鸥扇翅膀）
    extras?.update?.(delta, elapsed);

    // 雨
    rain?.update?.(delta);

    // 闪电（会触发雷声）
    lightning?.update?.(elapsed, sounds);

    // 控制器
    controls?.update?.(delta);

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();

  // 窗口大小变化
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

main().catch((err) => {
  console.error('初始化失败:', err);
  loadingEl.textContent = '加载失败，请打开控制台查看错误';
});
