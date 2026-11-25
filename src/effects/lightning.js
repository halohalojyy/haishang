import * as THREE from 'three';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';

// ⚡ 闪电几何体管理器
class LightningBolt {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;
    this.bolts = [];
    this.resolution = new THREE.Vector2(window.innerWidth, window.innerHeight);

    window.addEventListener('resize', () => {
      this.resolution.set(window.innerWidth, window.innerHeight);
      this.bolts.forEach(b => { b.line.material.resolution = this.resolution; });
    });
  }

  // 在相机前方扇形区域生成闪电
  spawn() {
    // 取相机正前方的水平方向
    const forward = new THREE.Vector3();
    this.camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();

    // 在相机前方 ±54° 扇形区域内随机
    const sideAngle = (Math.random() - 0.5) * Math.PI * 0.6;
    const distance = 250 + Math.random() * 150;
    const rotated = forward.clone().applyAxisAngle(
      new THREE.Vector3(0, 1, 0), sideAngle
    );

    const startHeight = 120 + Math.random() * 50;
    const start = new THREE.Vector3(
      this.camera.position.x + rotated.x * distance,
      startHeight,
      this.camera.position.z + rotated.z * distance
    );
    const end = new THREE.Vector3(
      start.x + (Math.random() - 0.5) * 40,
      5 + Math.random() * 20,
      start.z + (Math.random() - 0.5) * 40
    );

    // 主干
    this.createSegment(start, end, 12, 0.12, 5);

    // 分支
    const branches = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < branches; i++) {
      const t = 0.3 + Math.random() * 0.5;
      const branchStart = start.clone().lerp(end, t);
      const branchDir = new THREE.Vector3(
        (Math.random() - 0.5) * 2,
        -0.5 - Math.random() * 0.5,
        (Math.random() - 0.5) * 2
      ).normalize();
      const branchEnd = branchStart.clone().add(
        branchDir.multiplyScalar(30 + Math.random() * 30)
      );
      this.createSegment(branchStart, branchEnd, 6, 0.2, 3);
    }
  }

  // 创建一段锯齿状闪电
  createSegment(start, end, segments, jaggedness, lineWidth) {
    const totalLength = end.distanceTo(start);
    const positions = [start.x, start.y, start.z];

    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      const p = start.clone().lerp(end, t);
      p.x += (Math.random() - 0.5) * totalLength * jaggedness;
      p.y += (Math.random() - 0.5) * totalLength * jaggedness * 0.5;
      p.z += (Math.random() - 0.5) * totalLength * jaggedness;
      positions.push(p.x, p.y, p.z);
    }
    positions.push(end.x, end.y, end.z);

    const geometry = new LineGeometry();
    geometry.setPositions(positions);

    const material = new LineMaterial({
      color: 0xffffff,
      linewidth: lineWidth,
      resolution: this.resolution,
      transparent: true,
      opacity: 1,
      depthWrite: false
    });

    const line = new Line2(geometry, material);
    this.scene.add(line);

    this.bolts.push({ line, life: 0.3, age: 0 });
  }

  // 每帧更新：闪烁 + 渐隐 + 销毁
  update(delta) {
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const b = this.bolts[i];
      b.age += delta;
      const t = b.age / b.life;

      if (t >= 1) {
        this.scene.remove(b.line);
        b.line.geometry.dispose();
        b.line.material.dispose();
        this.bolts.splice(i, 1);
      } else {
        const flicker = Math.random() > 0.5 ? 1 : 0.4;
        b.line.material.opacity = (1 - t) * flicker;
      }
    }
  }
}

export function initLightning(scene, camera) {
  const flashLight = new THREE.DirectionalLight(0xc8d4ff, 0);
  flashLight.position.set(30, 200, 30);
  scene.add(flashLight);

  const flashAmbient = new THREE.AmbientLight(0xb0c0ff, 0);
  scene.add(flashAmbient);

  const bolt = new LightningBolt(scene, camera);

  let nextFlashTime = 3 + Math.random() * 5;   // 首次 3-8 秒后出现
  let flashTimer = 0;
  let flashing = false;
  let flashDuration = 0;
  let lastElapsed = 0;
  let thunderTriggered = false;

  function triggerFlash() {
    flashing = true;
    flashTimer = 0;
    flashDuration = 0.25 + Math.random() * 0.2;
    thunderTriggered = false;
    bolt.spawn();
  }

  return {
    flashLight,
    flashAmbient,
    update(elapsed, sounds) {
      const delta = elapsed - lastElapsed;
      lastElapsed = elapsed;

      bolt.update(delta);

      // 自动触发：到点就闪
      if (!flashing && elapsed > nextFlashTime) {
        triggerFlash();
      }

      if (flashing) {
        flashTimer += delta;
        const t = flashTimer / flashDuration;
        const intensity = t < 0.25 ? 80
                        : t < 0.35 ? 0
                        : t < 0.6  ? 60
                        : t < 0.75 ? 10
                        : 30 * (1 - t);
        flashLight.intensity = Math.max(0, intensity);
        flashAmbient.intensity = Math.max(0, intensity * 0.3);

        if (!thunderTriggered && flashTimer > 0.4) {
          sounds?.playThunder?.();
          thunderTriggered = true;
        }

        if (flashTimer > flashDuration) {
          flashing = false;
          flashLight.intensity = 0;
          flashAmbient.intensity = 0;
          nextFlashTime = elapsed + 5 + Math.random() * 8;   // 之后间隔 5-13 秒
        }
      }
    }
  };
}