import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';

const SEAGULL_PATH = './assets/models/seagull.glb';

export async function loadExtraModels(scene) {
  const loader = new GLTFLoader();
  const seagulls = [];


  //  海鸥（骨骼动画 + 盘旋飞行）
  try {
    const gltf = await loader.loadAsync(SEAGULL_PATH);
    const seagullProto = gltf.scene;

    seagullProto.rotation.set(Math.PI / 2, 0, 0);
    seagullProto.updateMatrixWorld(true);

    for (let i = 0; i < 3; i++) {
      const seagull = cloneSkinned(seagullProto);

      const pivot = new THREE.Group();
      pivot.add(seagull);

      // 飞行缩放
      pivot.scale.set(2, 2, 2);

      // 随机初始位置参数
      const baseY = 45 + Math.random() * 15;

      pivot.position.set(
        (Math.random() - 0.5) * 80,
        baseY,
        (Math.random() - 0.5) * 80
      );

      // 动画 mixer
      let mixer = null;
      if (gltf.animations?.length > 0) {
        mixer = new THREE.AnimationMixer(seagull);
        gltf.animations.forEach((clip) => mixer.clipAction(clip).play());
      }

      seagulls.push({
        mesh: pivot,
        mixer,
        speed: 0.3 + Math.random() * 0.3,
        radius: 30 + Math.random() * 20,
        offset: Math.random() * Math.PI * 2,
        baseY
      });

      scene.add(pivot);
    }

    console.log(' 海鸥群初始化完成');
  } catch (err) {
    console.warn(' 海鸥模型未找到', err);
  }

  // 更新函数（飞行 + 动画）
  return {
    seagulls,

    update(delta, elapsed) {
      seagulls.forEach((s) => {
        // 盘旋飞行轨迹
        s.mesh.position.x =
          Math.cos(elapsed * s.speed + s.offset) * s.radius;

        s.mesh.position.z =
          Math.sin(elapsed * s.speed + s.offset) * s.radius;

        s.mesh.position.y =
          s.baseY + Math.sin(elapsed * s.speed * 0.5) * 5;

        // 朝向飞行方向（关键）
        s.mesh.rotation.y =
          -elapsed * s.speed + s.offset + Math.PI / 2;

        // 动画更新
        if (s.mixer) s.mixer.update(delta);
      });
    }
  };
}