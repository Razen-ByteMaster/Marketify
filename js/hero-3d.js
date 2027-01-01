import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

(() => {
  "use strict";
  const canvas = document.getElementById("heroCanvas");
  const hero = document.querySelector(".hero");
  const host = document.getElementById("heroArt");
  if (!canvas || !hero || !host) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 7.8);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  } catch (e) {
    host.classList.add("hero-3d-unavailable");
    console.error("Marketify 3D hero could not start:", e);
    return;
  }
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // Realistic studio reflections for the chrome (essential for metal).
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  if ("environmentIntensity" in scene) scene.environmentIntensity = 0.85;

  // Lights (key light casts the soft shadow).
  scene.add(new THREE.HemisphereLight(0xddeeff, 0x06183b, 1.4));
  const key = new THREE.DirectionalLight(0xffffff, 3.2);
  key.position.set(-3.5, 5, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -4; key.shadow.camera.right = 4;
  key.shadow.camera.top = 4; key.shadow.camera.bottom = -4;
  key.shadow.radius = 6; key.shadow.bias = -0.0004;
  scene.add(key);
  const blueLight = new THREE.PointLight(0x1688ff, 30, 14, 2); blueLight.position.set(3.5, 1.5, 3.2); scene.add(blueLight);
  const limeLight = new THREE.PointLight(0xd6f74c, 14, 12, 2); limeLight.position.set(-3, -1.5, 2.2); scene.add(limeLight);
  const rim = new THREE.DirectionalLight(0x6db8ff, 1.8); rim.position.set(1, -3, -4); scene.add(rim);

  const rig = new THREE.Group(); scene.add(rig);
  const lock = new THREE.Group(); rig.add(lock);

  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xf2f7fb, metalness: 1.0, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.7 });
  const chromeSoft = new THREE.MeshPhysicalMaterial({ color: 0xdcecf7, metalness: 1.0, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.5 });
  const blueFace = new THREE.MeshPhysicalMaterial({ color: 0x052a63, metalness: 0.3, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.45 });
  const chromeBright = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.9, roughness: 0.05, clearcoat: 1, envMapIntensity: 2.4 });
  const limeMat = new THREE.MeshPhysicalMaterial({ color: 0xd6f74c, emissive: 0x5a7606, emissiveIntensity: 0.5, metalness: 0.2, roughness: 0.18, clearcoat: 1, envMapIntensity: 1.2 });
  const glassBlue = new THREE.MeshPhysicalMaterial({ color: 0x0b6fe0, metalness: 0, roughness: 0.03, transparent: true, opacity: 0.85, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.9, ior: 1.45 });

  function roundedRect(w, h, r) {
    const x = -w / 2, y = -h / 2, s = new THREE.Shape();
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }
  function shadowed(mesh) { mesh.castShadow = true; mesh.receiveShadow = true; return mesh; }

  // Lock shell (chrome) + recessed navy face.
  const shellGeo = new THREE.ExtrudeGeometry(roundedRect(2.12, 1.82, 0.23), { depth: 0.28, bevelEnabled: true, bevelSegments: 5, steps: 1, bevelSize: 0.055, bevelThickness: 0.065, curveSegments: 20 });
  shellGeo.center();
  const shell = shadowed(new THREE.Mesh(shellGeo, chrome)); shell.position.y = -0.18; lock.add(shell);

  const faceGeo = new THREE.ExtrudeGeometry(roundedRect(1.78, 1.48, 0.14), { depth: 0.035, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.018, bevelThickness: 0.018, curveSegments: 18 });
  faceGeo.center();
  const face = shadowed(new THREE.Mesh(faceGeo, blueFace)); face.position.set(0, -0.18, 0.19); lock.add(face);

  // Shackle: curved tube arch + vertical collars.
  const shackleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.48, 0.6, 0.02), new THREE.Vector3(-0.48, 1.12, 0.02),
    new THREE.Vector3(-0.4, 1.52, 0.02), new THREE.Vector3(0, 1.68, 0.02),
    new THREE.Vector3(0.4, 1.52, 0.02), new THREE.Vector3(0.48, 1.12, 0.02),
    new THREE.Vector3(0.48, 0.6, 0.02)
  ]);
  lock.add(shadowed(new THREE.Mesh(new THREE.TubeGeometry(shackleCurve, 90, 0.105, 20, false), chrome)));
  [-0.48, 0.48].forEach((x) => {
    const collar = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.22, 28), chromeSoft));
    collar.position.set(x, 0.68, 0.02); lock.add(collar);
  });

  // Growth arrow: one beveled extruded shape pointing up-right.
  const a = new THREE.Shape();
  a.moveTo(-0.68, -0.095); a.lineTo(0.22, -0.095); a.lineTo(0.22, -0.3);
  a.lineTo(0.78, 0); a.lineTo(0.22, 0.3); a.lineTo(0.22, 0.095); a.lineTo(-0.68, 0.095); a.closePath();
  const arrowGeo = new THREE.ExtrudeGeometry(a, { depth: 0.14, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.035, bevelThickness: 0.04, steps: 1 });
  arrowGeo.center();
  const arrow = shadowed(new THREE.Mesh(arrowGeo, chromeBright));
  arrow.rotation.z = Math.PI / 4;
  arrow.position.set(-0.03, -0.07, 0.3);
  lock.add(arrow);

  // Orbital rings: thick chrome ellipse (in XZ plane, tilted) + lime arc on the same path + small loop upper-left.
  function ringTube(rx, rz, tube, mat, startT, frac, closed) {
    const pts = [], N = 160;
    const endT = closed ? startT + Math.PI * 2 : startT + Math.PI * 2 * frac;
    for (let i = 0; i <= N; i++) {
      const t = startT + (endT - startT) * (i / N);
      pts.push(new THREE.Vector3(Math.cos(t) * rx, 0, Math.sin(t) * rz));
    }
    const curve = new THREE.CatmullRomCurve3(pts, closed);
    return shadowed(new THREE.Mesh(new THREE.TubeGeometry(curve, 220, tube, 18, closed), mat));
  }
  const orbit = new THREE.Group();
  orbit.rotation.set(0.45, 0, -0.32);
  orbit.position.set(0, -0.32, -0.12);
  rig.add(orbit);
  orbit.add(ringTube(2.6, 1.12, 0.075, chrome, 0, 0, true));                    // full chrome ring
  orbit.add(ringTube(2.6, 1.12, 0.105, limeMat, Math.PI * 0.1, 0.4, false));   // lime front arc

  const loopGroup = new THREE.Group();
  loopGroup.position.set(-1.95, 1.12, -0.65); loopGroup.rotation.set(0.28, 0, -0.72);
  loopGroup.add(ringTube(0.95, 0.62, 0.05, chromeSoft, 0, 0, true));
  rig.add(loopGroup);

  // Glossy blue glass bubbles (reference positions, gentle independent bob).
  const bubbles = [];
  const bubbleGeo = new THREE.SphereGeometry(0.19, 40, 32);
  [
    { p: [2.15, 0.6, 0.35], s: 1.0 }, { p: [-2.0, -0.9, 0.4], s: 0.85 },
    { p: [1.8, -0.85, -0.3], s: 0.6 }, { p: [-1.0, -1.35, 0.5], s: 0.65 }
  ].forEach((b, i) => {
    const m = shadowed(new THREE.Mesh(bubbleGeo, glassBlue));
    m.position.set(b.p[0], b.p[1], b.p[2]); m.scale.setScalar(b.s);
    m.userData = { baseY: b.p[1], phase: i * 1.7 };
    rig.add(m); bubbles.push(m);
  });

  // Soft shadow catcher (the CSS glow behind the canvas provides the halo).
  const catcher = new THREE.Mesh(new THREE.PlaneGeometry(9, 4),
    new THREE.ShadowMaterial({ opacity: 0.14 }));
  catcher.rotation.x = -Math.PI / 2; catcher.position.y = -1.62; catcher.receiveShadow = true;
  rig.add(catcher);

  // Pointer interaction with damping (smooth inertia), returns to rest on leave.
  const target = { x: 0, y: 0 }, current = { x: 0, y: 0 };
  function onMove(e) {
    const r = hero.getBoundingClientRect();
    target.x = THREE.MathUtils.clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1);
    target.y = THREE.MathUtils.clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1);
  }
  function reset() { target.x = 0; target.y = 0; }
  if (finePointer) {
    hero.addEventListener("pointermove", onMove, { passive: true });
    hero.addEventListener("pointerleave", reset, { passive: true });
    hero.addEventListener("pointercancel", reset, { passive: true });
    window.addEventListener("blur", reset, { passive: true });
  }

  // Sizing / responsive framing.
  const mobile = () => Math.min(window.devicePixelRatio || 1, host.clientWidth < 700 ? 1.5 : 2);
  function updateSize() {
    const w = Math.max(1, host.clientWidth), h = Math.max(1, host.clientHeight);
    camera.aspect = w / h;
    camera.position.z = w < 430 ? 10.2 : (w < 700 ? 9.0 : 7.0);
    rig.scale.setScalar((w < 380 ? 0.95 : 1.18));
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(mobile());
    renderer.setSize(w, h, false);
  }
  const ro = new ResizeObserver(updateSize); ro.observe(host); updateSize();

  // Pause rendering when the hero is off-screen.
  let visible = true;
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; }, { threshold: 0.02 }).observe(host);

  const clock = new THREE.Clock();
  function animate() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    if (!visible || document.hidden) return;

    const k = reducedMotion ? 18 : 5.5; // damping lambda -> smooth catch-up with inertia feel
    current.x = THREE.MathUtils.damp(current.x, target.x, k, dt);
    current.y = THREE.MathUtils.damp(current.y, target.y, k, dt);

    const idle = reducedMotion ? 0 : 1;
    rig.rotation.y = current.x * 0.38 + Math.sin(t * 0.42) * 0.035 * idle;
    rig.rotation.x = -current.y * 0.22;
    rig.position.x = current.x * 0.18;
    rig.position.y = Math.sin(t * 0.9) * 0.055 * idle - current.y * 0.1;

    lock.rotation.y = current.x * 0.14;
    lock.rotation.x = -current.y * 0.08;

    orbit.rotation.z = -0.32 + current.x * 0.06 + t * 0.035 * idle; // lime arc slowly travels the ring
    loopGroup.rotation.z = -0.72 + Math.sin(t * 0.3) * 0.08 * idle;

    if (!reducedMotion) bubbles.forEach((b) => {
      b.position.y = b.userData.baseY + Math.sin(t * 1.3 + b.userData.phase) * 0.07;
    });

    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(animate);

  window.addEventListener("pagehide", () => {
    renderer.setAnimationLoop(null);
    ro.disconnect(); pmrem.dispose(); renderer.dispose();
  }, { once: true });
})();
