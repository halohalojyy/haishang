import * as THREE from 'three';

const SOUNDS = {
  waves:   { path: './assets/audio/waves.mp3',   loop: true,  volume: 0.6 },
  rain:    { path: './assets/audio/rain.mp3',    loop: true,  volume: 0.5 },
  wind:    { path: './assets/audio/wind.mp3',    loop: true,  volume: 0.3 },
  foghorn: { path: './assets/audio/foghorn.mp3', loop: true,  volume: 0.2 },
  thunder: { path: './assets/audio/thunder.mp3', loop: false, volume: 0.9 }
};

export function initSounds(camera) {
  const listener = new THREE.AudioListener();
  camera.add(listener);

  const audioLoader = new THREE.AudioLoader();
  const audios = {};

  // 加载所有音频
  Object.entries(SOUNDS).forEach(([name, cfg]) => {
    const sound = new THREE.Audio(listener);
    audioLoader.load(
      cfg.path,
      (buffer) => {
        sound.setBuffer(buffer);
        sound.setLoop(cfg.loop);
        sound.setVolume(cfg.volume);
        console.log(`音频加载完成: ${name}`);
      },
      undefined,
      () => console.warn(`音频未找到: ${cfg.path}`)
    );
    audios[name] = sound;
  });

  return {
    audios,
    // 启动所有循环音效（用户首次点击后调用）
    startAll() {
      ['waves', 'rain', 'wind', 'foghorn'].forEach((name) => {
        const a = audios[name];
        if (a?.buffer && !a.isPlaying) a.play();
      });
    },
    // 闪电触发雷声
    playThunder() {
      const t = audios.thunder;
      if (t?.buffer) {
        if (t.isPlaying) t.stop();
        t.play();
      }
    }
  };
}
