import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const MODEL_PATH = './assets/models/lighthouse.glb';

// 对齐调试完成后改成 false，关闭可视化辅助
const DEBUG = false;

// 灯泡相对灯罩几何中心的垂直偏移（原点对准时为 0）
const BULB_Y = 1;

export async function loadLighthouse(scene) {
  const group = new THREE.Group();
  scene.add(group);

  let model = null;
  let lantern = null;
  let lanternPosition = new THREE.Vector3(0, 28, 0);   // 默认值

  try {
    const loader = new GLTFLoader();
    const gltf = await loader.loadAsync(MODEL_PATH);
    model = gltf.scene;
    model.scale.set(1, 1, 1);
    model.position.set(0, 7, 0);

    model.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
      if (child.name === 'Lantern') {
        lantern = child;
        console.log('找到灯罩:', child);

        if (DEBUG) {
          const axesHelper = new THREE.AxesHelper(15);
          lantern.add(axesHelper);
        }
      }
    });

    group.add(model);

    // 模型加入 group 后强制更新世界矩阵，再算灯罩的真实世界位置
    group.updateMatrixWorld(true);
    if (lantern) {
      const box = new THREE.Box3().setFromObject(lantern);
      const worldCenter = box.getCenter(new THREE.Vector3());
      lanternPosition = group.worldToLocal(worldCenter.clone());
      console.log('灯罩位置（group 局部）:', lanternPosition);
    }

    console.log('灯塔模型加载完成');
  } catch (err) {
    console.warn('灯塔模型未找到，使用占位圆柱。');
    const placeholder = new THREE.Mesh(
      new THREE.CylinderGeometry(2, 3, 30, 16),
      new THREE.MeshStandardMaterial({ color: 0xcccccc, roughness: 0.7 })
    );
    placeholder.position.y = 15;
    placeholder.castShadow = true;
    group.add(placeholder);
  }

  const beamPivot = new THREE.Group();
  beamPivot.position.copy(lanternPosition);
  beamPivot.position.y += BULB_Y;
  group.add(beamPivot);

  //  1) SpotLight 光源 
  const beamLight = new THREE.SpotLight(
    0xfff4d4,
    150,
    400,
    Math.PI / 10,
    0.4,
    1
  );
  beamLight.position.set(0, 0, 0);
  beamLight.castShadow = false;
  beamPivot.add(beamLight);

  const beamTarget = new THREE.Object3D();
  beamTarget.position.set(50, 0, 0);
  beamPivot.add(beamTarget);
  beamLight.target = beamTarget;

  //  2) 可见的光柱锥体 
  const beamLength = 80;
  const beamRadius = 20;
  const beamGeo = new THREE.ConeGeometry(beamRadius, beamLength, 32, 16, true);

  // 把变换烘焙进几何体：锥尖在 (0,0,0)，锥底在 (beamLength, 0, 0)
  // 先旋转，让圆锥朝 +X
  beamGeo.rotateZ(Math.PI / 2);
  beamGeo.translate(beamLength / 2, 0, 0);
  beamGeo.computeBoundingSphere();
  beamGeo.computeBoundingBox();

  // 顶点颜色梯度：尖端亮、远端暗
  const positions = beamGeo.attributes.position;
  const colors = new Float32Array(positions.count * 3);
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const t = 1 - (x / beamLength);
    colors[i * 3]     = t;
    colors[i * 3 + 1] = t;
    colors[i * 3 + 2] = t;
  }
  beamGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfff4d4,
    vertexColors: true,
    transparent: true,
    opacity: 0.5,                          
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  const beamCone = new THREE.Mesh(beamGeo, beamMat);
  beamCone.position.set(0, 0, 1);
  beamCone.frustumCulled = false;        
  beamPivot.add(beamCone);

  //  3) 调试用红色小球：标记 beamPivot 中心 
  if (DEBUG) {
    const tipMarker = new THREE.Mesh(
      new THREE.SphereGeometry(0.5, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xff0000 })
    );
    tipMarker.position.set(0, 0, 0);
    beamPivot.add(tipMarker);
  }

  
  return {
    group, model, beamLight, beamTarget, beamCone, beamPivot, lantern,
    update(elapsed) {
      const angle = elapsed * 0.5;
      beamPivot.rotation.y = angle;
      if (lantern) {
        lantern.rotation.y = angle;
      }
    }
  };
}