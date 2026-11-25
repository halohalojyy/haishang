import * as THREE from 'three';

const RAIN_COUNT = 12000;
const AREA_SIZE = 600;
const RAIN_HEIGHT = 150;

export function initRain(scene) {
  // 每根雨丝用两个点（起点 + 终点）画成短线
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(RAIN_COUNT * 6);   // 每根 2 个点 × 3 坐标
  const velocities = new Float32Array(RAIN_COUNT);

  for (let i = 0; i < RAIN_COUNT; i++) {
    const x = (Math.random() - 0.5) * AREA_SIZE;
    const y = Math.random() * RAIN_HEIGHT;
    const z = (Math.random() - 0.5) * AREA_SIZE;
    // 起点
    positions[i * 6]     = x;
    positions[i * 6 + 1] = y;
    positions[i * 6 + 2] = z;
    // 终点（上方 0.8 米，画一条向上的短线 = 下落雨丝）
    positions[i * 6 + 3] = x;
    positions[i * 6 + 4] = y + 0.8;
    positions[i * 6 + 5] = z;
    velocities[i] = 40 + Math.random() * 30;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const material = new THREE.LineBasicMaterial({
    color: 0xaabbcc,
    transparent: true,
    opacity: 0.4
  });

  const rain = new THREE.LineSegments(geometry, material);
  scene.add(rain);

  return {
    rain,
    update(delta) {
      const pos = geometry.attributes.position.array;
      for (let i = 0; i < RAIN_COUNT; i++) {
        // 起点和终点都往下移
        pos[i * 6 + 1] -= velocities[i] * delta;
        pos[i * 6 + 4] -= velocities[i] * delta;
        if (pos[i * 6 + 1] < 0) {
          const x = (Math.random() - 0.5) * AREA_SIZE;
          const z = (Math.random() - 0.5) * AREA_SIZE;
          pos[i * 6]     = x;
          pos[i * 6 + 1] = RAIN_HEIGHT;
          pos[i * 6 + 2] = z;
          pos[i * 6 + 3] = x;
          pos[i * 6 + 4] = RAIN_HEIGHT + 0.8;
          pos[i * 6 + 5] = z;
        }
      }
      geometry.attributes.position.needsUpdate = true;
    }
  };
}