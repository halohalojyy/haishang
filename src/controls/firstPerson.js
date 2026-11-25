import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

const MOVE_SPEED = 20;                     // 飞行速度，可以调大

export function initControls(camera, renderer) {
  const controls = new PointerLockControls(camera, renderer.domElement);

  const keys = {
    w: false, a: false, s: false, d: false,
    space: false, ctrl: false, shift: false
  };

  window.addEventListener('keydown', (e) => {
    switch (e.code) {
      case 'KeyW': keys.w = true; break;
      case 'KeyA': keys.a = true; break;
      case 'KeyS': keys.s = true; break;
      case 'KeyD': keys.d = true; break;
      case 'Space': keys.space = true; e.preventDefault(); break;  // 防止页面滚动
      case 'ControlLeft':
      case 'ControlRight': keys.ctrl = true; break;
      case 'ShiftLeft': keys.shift = true; break;
    }
  });
  window.addEventListener('keyup', (e) => {
    switch (e.code) {
      case 'KeyW': keys.w = false; break;
      case 'KeyA': keys.a = false; break;
      case 'KeyS': keys.s = false; break;
      case 'KeyD': keys.d = false; break;
      case 'Space': keys.space = false; break;
      case 'ControlLeft':
      case 'ControlRight': keys.ctrl = false; break;
      case 'ShiftLeft': keys.shift = false; break;
    }
  });

  const forward = new THREE.Vector3();
  const right = new THREE.Vector3();
  const worldUp = new THREE.Vector3(0, 1, 0);

  return {
    controls,
    lock() {
      if (!controls.isLocked) controls.lock();
    },
    isLocked() { return controls.isLocked; },
    update(delta) {
      if (!controls.isLocked) return;

      const speed = MOVE_SPEED * (keys.shift ? 2.5 : 1) * delta;

      // ⭐ 关键：getWorldDirection 取真实视线方向（包含 Y 分量，能往上下飞）
      camera.getWorldDirection(forward);
      // 注意：这里不再 forward.y = 0
      forward.normalize();

      // 左右方向：用世界 Y 轴叉乘，保证水平
      right.crossVectors(forward, worldUp).normalize();

      // 飞行
      if (keys.w) camera.position.addScaledVector(forward, speed);
      if (keys.s) camera.position.addScaledVector(forward, -speed);
      if (keys.a) camera.position.addScaledVector(right, -speed);
      if (keys.d) camera.position.addScaledVector(right, speed);

      // 显式垂直
      if (keys.space) camera.position.y += speed;
      if (keys.ctrl)  camera.position.y -= speed;

      // 不让飞到水里
      camera.position.y = Math.max(camera.position.y, 1);
    }
  };
}