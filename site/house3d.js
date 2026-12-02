// 3D house scene for the homepage hero.
// Loads only after the page (and the quote form) is ready, so it never slows the form down.
// If the device can't do 3D, the box simply stays hidden.
(function () {
  const box = document.getElementById('hero-3d');
  if (!box) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function canWebGL() {
    try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
    catch (e) { return false; }
  }

  function start() {
    if (!canWebGL()) { box.classList.add('off'); return; }
    import('./vendor/three.module.min.js').then(build).catch(function () { box.classList.add('off'); });
  }

  function build(THREE) {
    const W = () => box.clientWidth, H = () => box.clientHeight;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W(), H());
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    box.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, W() / H(), 0.1, 100);
    camera.position.set(0, 3.4, 9.5);
    camera.lookAt(0, 0.9, 0);

    // Lights
    scene.add(new THREE.HemisphereLight(0xdbe9ff, 0x2a4a2a, 1.4));
    const sun = new THREE.DirectionalLight(0xfff1d6, 2.2);
    sun.position.set(4, 7, 5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 });
    scene.add(sun);

    const mat = (color, extra) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.75, flatShading: true }, extra || {}));
    const mesh = (geo, m, x, y, z, parent) => {
      const o = new THREE.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0);
      o.castShadow = true; o.receiveShadow = true; (parent || world).add(o); return o;
    };

    const world = new THREE.Group();
    scene.add(world);

    // Lawn
    mesh(new THREE.CylinderGeometry(3.1, 3.2, 0.3, 40), mat(0x5fa84a), 0, -0.15, 0);
    mesh(new THREE.CylinderGeometry(3.2, 3.0, 0.25, 40), mat(0x8a6a4a), 0, -0.42, 0);

    // House
    const house = new THREE.Group(); world.add(house);
    mesh(new THREE.BoxGeometry(2.4, 1.4, 1.8), mat(0xf4ead8), 0, 0.7, 0, house);
    // Roof: a long triangular prism
    const tri = new THREE.Shape(); tri.moveTo(-1.45, 0); tri.lineTo(1.45, 0); tri.lineTo(0, 1.05); tri.closePath();
    const roofGeo = new THREE.ExtrudeGeometry(tri, { depth: 2.1, bevelEnabled: false });
    roofGeo.translate(0, 0, -1.05);
    mesh(roofGeo, mat(0xb5532a), 0, 1.4, 0, house);
    mesh(new THREE.BoxGeometry(0.32, 0.7, 0.32), mat(0x8c5a44), 0.7, 2.05, -0.3, house); // chimney
    // Door and windows
    mesh(new THREE.BoxGeometry(0.42, 0.78, 0.05), mat(0xd9480f), 0, 0.39, 0.91, house);
    const glow = mat(0xffd43b, { emissive: 0xffc61a, emissiveIntensity: 0.7, roughness: 0.3 });
    const trim = mat(0xffffff);
    [-0.75, 0.75].forEach(function (x) {
      mesh(new THREE.BoxGeometry(0.5, 0.44, 0.04), trim, x, 0.85, 0.905, house);
      mesh(new THREE.BoxGeometry(0.42, 0.36, 0.05), glow, x, 0.85, 0.91, house);
    });
    mesh(new THREE.BoxGeometry(0.04, 0.44, 0.5), trim, 1.205, 0.85, 0, house);
    mesh(new THREE.BoxGeometry(0.05, 0.36, 0.42), glow, 1.21, 0.85, 0, house);
    // Path to the door
    mesh(new THREE.BoxGeometry(0.5, 0.04, 1.9), mat(0xd8d2c4), 0, 0.02, 1.85);

    // AC unit with a spinning fan (heating & AC)
    const ac = new THREE.Group(); ac.position.set(-1.75, 0, 0.35); world.add(ac);
    mesh(new THREE.BoxGeometry(0.6, 0.55, 0.6), mat(0xc9d1db), 0, 0.28, 0, ac);
    const fan = new THREE.Group(); fan.position.set(0, 0.565, 0); ac.add(fan);
    for (let i = 0; i < 3; i++) {
      const blade = mesh(new THREE.BoxGeometry(0.42, 0.02, 0.1), mat(0x3a4356), 0, 0, 0, fan);
      blade.rotation.y = (i * Math.PI) / 3;
    }

    // Tree
    mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.7, 6), mat(0x7a5236), 1.95, 0.35, -0.6);
    mesh(new THREE.IcosahedronGeometry(0.55, 0), mat(0x3f8a3a), 1.95, 1.05, -0.6);
    mesh(new THREE.IcosahedronGeometry(0.38, 0), mat(0x4e9c46), 1.85, 1.5, -0.5);
    // Bushes
    mesh(new THREE.IcosahedronGeometry(0.22, 0), mat(0x468f3f), -0.55, 0.16, 1.1);
    mesh(new THREE.IcosahedronGeometry(0.2, 0), mat(0x468f3f), 0.55, 0.15, 1.1);

    // Floating service icons: water drop (plumbing), bolt (electrical), snowflake (AC)
    const icons = [];
    function addIcon(obj, angle, height) { obj.userData = { angle, height }; scene.add(obj); icons.push(obj); }

    const drop = new THREE.Group();
    const dropMat = mat(0x3ba3ff, { roughness: 0.25, metalness: 0.1, flatShading: false });
    mesh(new THREE.SphereGeometry(0.22, 20, 16), dropMat, 0, 0, 0, drop);
    mesh(new THREE.ConeGeometry(0.19, 0.32, 20), dropMat, 0, 0.27, 0, drop);
    addIcon(drop, 0, 2.6);

    const bolt = new THREE.Shape();
    [[0.05, 0.4], [-0.2, -0.02], [-0.01, -0.02], [-0.08, -0.4], [0.2, 0.06], [0.01, 0.06], [0.05, 0.4]]
      .forEach(function (p, i) { i ? bolt.lineTo(p[0], p[1]) : bolt.moveTo(p[0], p[1]); });
    const boltGeo = new THREE.ExtrudeGeometry(bolt, { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 });
    boltGeo.center();
    const boltObj = new THREE.Group();
    mesh(boltGeo, mat(0xffd43b, { emissive: 0xffb400, emissiveIntensity: 0.35 }), 0, 0, 0, boltObj);
    addIcon(boltObj, (2 * Math.PI) / 3, 2.9);

    const flake = new THREE.Group();
    const flakeMat = mat(0xe6f4ff, { emissive: 0x9fd2ff, emissiveIntensity: 0.3 });
    for (let i = 0; i < 3; i++) {
      const arm = mesh(new THREE.BoxGeometry(0.6, 0.06, 0.06), flakeMat, 0, 0, 0, flake);
      arm.rotation.z = (i * Math.PI) / 3;
    }
    addIcon(flake, (4 * Math.PI) / 3, 2.45);

    // Motion: slow turn, gentle tilt toward the mouse (desktop only)
    let targetTilt = 0, tilt = 0;
    if (window.matchMedia('(hover: hover)').matches) {
      window.addEventListener('pointermove', function (e) {
        targetTilt = (e.clientX / window.innerWidth - 0.5) * 0.6;
      }, { passive: true });
    }

    let running = true, visible = true, last = performance.now(), t = 0;
    function frame(now) {
      const dt = Math.min((now - last) / 1000, 0.05); last = now; t += dt;
      tilt += (targetTilt - tilt) * 0.05;
      world.rotation.y = -0.45 + Math.sin(t * 0.35) * 0.35 + tilt;
      fan.rotation.y += dt * 6;
      icons.forEach(function (o, i) {
        const a = o.userData.angle + t * 0.4;
        o.position.set(Math.cos(a) * 2.6, o.userData.height + Math.sin(t * 1.6 + i * 2) * 0.12, Math.sin(a) * 2.6 * 0.6 - 0.2);
        o.rotation.y = t * 1.2 + i;
      });
      renderer.render(scene, camera);
    }
    function loop(now) { if (!running) return; frame(now); requestAnimationFrame(loop); }
    function setRunning(on) {
      if (reduceMotion) return;
      if (on && !running) { running = true; last = performance.now(); requestAnimationFrame(loop); }
      if (!on) running = false;
    }

    if (reduceMotion) { running = false; frame(performance.now()); }
    else requestAnimationFrame(loop);

    // Pause when scrolled away or the tab is hidden, to save battery
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; setRunning(visible && !document.hidden); }).observe(box);
    }
    document.addEventListener('visibilitychange', function () { setRunning(visible && !document.hidden); });

    window.addEventListener('resize', function () {
      renderer.setSize(W(), H());
      camera.aspect = W() / H(); camera.updateProjectionMatrix();
      if (!running) frame(performance.now());
    });

    box.classList.add('ready');
  }

  function whenIdle() { ('requestIdleCallback' in window) ? requestIdleCallback(start, { timeout: 2000 }) : setTimeout(start, 300); }
  if (document.readyState === 'complete') whenIdle(); else window.addEventListener('load', whenIdle);
})();
