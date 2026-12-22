import { useEffect, useRef } from "react";
import * as THREE from "three";

export type RobotEmotion = "idle" | "happy" | "think" | "encourage";

interface Props {
  emotion: RobotEmotion;
  speaking: boolean;
  height?: number;
}

/**
 * A friendly 3D robot mentor built from Three.js primitives.
 * Animations: hover-bob, pointer-following head, blinking eyes, pulsing
 * antenna, waving arm on "happy", thinking head-tilt, speaking mouth.
 */
export default function Robot3D({ emotion, speaking, height = 300 }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const emotionRef = useRef(emotion);
  const speakingRef = useRef(speaking);
  emotionRef.current = emotion;
  speakingRef.current = speaking;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 2.1, 7.2);
    camera.lookAt(0, 1.7, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    host.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(4, 6, 6);
    scene.add(key);
    const rim = new THREE.PointLight(0x818cf8, 18, 20);
    rim.position.set(-4, 3, -3);
    scene.add(rim);
    const warm = new THREE.PointLight(0xfbbf24, 8, 14);
    warm.position.set(3, 1.2, 3);
    scene.add(warm);

    const mat = (color: number, rough = 0.35, metal = 0.25) =>
      new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
    const glow = (color: number, intensity = 1.6) =>
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.4 });

    const robot = new THREE.Group();
    scene.add(robot);

    // --- Torso ---
    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.55, 0.95), mat(0x4f46e5, 0.3, 0.35));
    torso.position.set(0, 1.55, 0);
    robot.add(torso);
    const belly = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.08), mat(0xe0e7ff, 0.25, 0.1));
    belly.position.set(0, 1.5, 0.5);
    robot.add(belly);
    // chest core
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.1, 24), glow(0xf59e0b, 1.8));
    core.rotation.x = Math.PI / 2;
    core.position.set(0, 1.78, 0.56);
    robot.add(core);
    const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.045, 12, 32), glow(0x22d3ee, 1.2));
    coreRing.position.set(0, 1.78, 0.56);
    robot.add(coreRing);
    // chest bars (battery level look)
    for (let i = 0; i < 3; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.55 - i * 0.08, 0.09, 0.05), glow(0x34d399, 1.1));
      bar.position.set(0, 1.38 - i * 0.2, 0.56);
      robot.add(bar);
    }

    // --- Head group ---
    const head = new THREE.Group();
    head.position.set(0, 2.85, 0);
    robot.add(head);
    const skull = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.25, 1.2), mat(0xe2e8f0, 0.28, 0.2));
    head.add(skull);
    const crown = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.28, 1.22), mat(0x4f46e5, 0.3, 0.3));
    crown.position.y = 0.52;
    head.add(crown);
    const face = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.95, 0.06), mat(0x0f172a, 0.15, 0.4));
    face.position.set(0, -0.05, 0.62);
    head.add(face);
    const eyeGeo = new THREE.SphereGeometry(0.11, 16, 16);
    const eyeL = new THREE.Mesh(eyeGeo, glow(0x22d3ee, 2.2));
    const eyeR = new THREE.Mesh(eyeGeo, glow(0x22d3ee, 2.2));
    eyeL.position.set(-0.34, 0.08, 0.68);
    eyeR.position.set(0.34, 0.08, 0.68);
    head.add(eyeL, eyeR);
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 0.04), glow(0xfbbf24, 1.6));
    mouth.position.set(0, -0.32, 0.68);
    head.add(mouth);
    // ear discs
    const earGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.14, 20);
    const earL = new THREE.Mesh(earGeo, glow(0xf59e0b, 1.2));
    const earR = new THREE.Mesh(earGeo, glow(0xf59e0b, 1.2));
    earL.rotation.z = Math.PI / 2; earR.rotation.z = Math.PI / 2;
    earL.position.set(-0.95, 0, 0); earR.position.set(0.95, 0, 0);
    head.add(earL, earR);
    // antenna
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.5, 10), mat(0x94a3b8, 0.3, 0.6));
    stem.position.set(0, 0.9, 0);
    head.add(stem);
    const beaconMat = glow(0xfbbf24, 2);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 18), beaconMat);
    beacon.position.set(0, 1.2, 0);
    head.add(beacon);

    // --- Neck ---
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.3, 16), mat(0x64748b, 0.35, 0.5));
    neck.position.set(0, 2.35, 0);
    robot.add(neck);

    // --- Arms (pivot groups at shoulders) ---
    function makeArm(side: 1 | -1) {
      const g = new THREE.Group();
      g.position.set(side * 0.85, 2.05, 0);
      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), mat(0xf59e0b, 0.35, 0.3));
      g.add(shoulder);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.85, 12), mat(0xc7d2fe, 0.3, 0.3));
      upper.position.y = -0.5;
      g.add(upper);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 16), glow(0x818cf8, 0.9));
      hand.position.y = -1.02;
      g.add(hand);
      g.rotation.z = side * 0.22;
      robot.add(g);
      return g;
    }
    const armL = makeArm(-1);
    const armR = makeArm(1);

    // --- Hover base ---
    const baseCone = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.62, 0.55, 20), mat(0x3730a3, 0.35, 0.4));
    baseCone.position.set(0, 0.55, 0);
    robot.add(baseCone);
    const thrust = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.16, 0.3, 18), glow(0x22d3ee, 1.8));
    thrust.position.set(0, 0.22, 0);
    robot.add(thrust);
    const groundRing = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.045, 10, 48), glow(0x6366f1, 1.1));
    groundRing.rotation.x = Math.PI / 2;
    groundRing.position.set(0, 0.16, 0);
    robot.add(groundRing);

    // pointer tracking (head follows the student's cursor)
    let px = 0, py = 0, tx = 0, ty = 0;
    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove);

    const resize = () => {
      const w = host.clientWidth || 300;
      const h = host.clientHeight || height;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const clock = new THREE.Clock();
    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const emo = emotionRef.current;
      const talk = speakingRef.current;

      // hover + gentle sway
      robot.position.y = Math.sin(t * 1.8) * 0.07;
      robot.rotation.y = Math.sin(t * 0.5) * 0.06;
      groundRing.rotation.z = t * 0.6;
      coreRing.rotation.z = t * 1.4;

      // head follows pointer, with emotion overrides
      px += (tx - px) * 0.06;
      py += (ty - py) * 0.06;
      let headY = px * 0.45;
      let headX = py * 0.22;
      let headZ = 0;
      if (emo === "think") { headZ = 0.14; headX = 0.18; headY = px * 0.2; }
      if (talk) { headX += Math.sin(t * 9) * 0.035; }
      head.rotation.y += (headY - head.rotation.y) * 0.08;
      head.rotation.x += (headX - head.rotation.x) * 0.08;
      head.rotation.z += (headZ - head.rotation.z) * 0.08;

      // blinking (every ~3.4s, brief)
      const blink = t % 3.4 < 0.11 ? 0.12 : 1;
      eyeL.scale.y = blink; eyeR.scale.y = blink;

      // mouth opens while speaking (voice on)
      const mouthOpen = talk ? 0.6 + Math.abs(Math.sin(t * 11)) * 2.4 : 1;
      mouth.scale.y = mouthOpen;

      // beacon pulse — faster when celebrating
      beaconMat.emissiveIntensity = emo === "happy" ? 2.4 + Math.sin(t * 14) * 1.2 : 1.6 + Math.sin(t * 3.2) * 0.8;
      thrust.scale.y = 1 + Math.sin(t * 9) * 0.15;

      // arms by emotion
      if (emo === "happy") {
        armR.rotation.z = 2.5 + Math.sin(t * 10) * 0.45; // wave!
        armL.rotation.z = -0.5 + Math.sin(t * 6) * 0.15;
      } else if (emo === "encourage") {
        armR.rotation.z = 1.5 + Math.sin(t * 3) * 0.2; // thumbs-up-ish raise
        armL.rotation.z = -1.5 - Math.sin(t * 3) * 0.2;
      } else if (emo === "think") {
        armR.rotation.z = 0.9; // hand near chin
        armL.rotation.z = -0.25;
      } else {
        armR.rotation.z = 0.22 + Math.sin(t * 1.8) * 0.08;
        armL.rotation.z = -0.22 - Math.sin(t * 1.8 + 1) * 0.08;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      renderer.dispose();
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          const m = o.material as THREE.Material | THREE.Material[];
          (Array.isArray(m) ? m : [m]).forEach((mm) => mm.dispose());
        }
      });
      host.removeChild(renderer.domElement);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={hostRef} style={{ height }} className="w-full" aria-label="3D robot mentor" role="img" />;
}
