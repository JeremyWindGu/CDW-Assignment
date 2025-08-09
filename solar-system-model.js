(function () {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 800 / 400, 0.1, 1000);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(800, 400);
  renderer.setClearColor(0x0a0a0a); // Dark cyberpunk background

  document.getElementById('threejs-container-2').appendChild(renderer.domElement);

  // Scaling settings
  const SIZE_SCALE = 0.5;
  const BASE_DISTANCE = 14; // Distance from first planet to sun (doubled from 7)

  // Planet data
  const rawSizes = {
    sun: 3.5,
    mercury: 0.38,
    venus: 0.95,
    earth: 1.0,
    mars: 0.53,
    jupiter: 11.2,
    saturn: 9.45,
    uranus: 4.0,
    neptune: 3.9,
  };

  const planetNames = [
    'mercury', 'venus', 'earth', 'mars',
    'jupiter', 'saturn', 'uranus', 'neptune'
  ];

  // Cyberpunk color palette
  const colors = {
    sun: 0xff68ff,        // Pink
    mercury: 0x00e5ff,    // Light blue
    venus: 0xb6f800,      // Light green
    earth: 0xff4162,      // Magenta
    mars: 0xff68ff,       // Pink
    jupiter: 0x00e5ff,    // Light blue
    saturn: 0xb6f800,     // Light green
    uranus: 0xff4162,     // Magenta
    neptune: 0xff68ff,    // Pink
  };

  // Planet creation function
  function createPlanet(name, size, distance, color, emissive = false) {
    const material = emissive
      ? new THREE.MeshStandardMaterial({ 
          color, 
          emissive: color, 
          emissiveIntensity: 2,
          roughness: 0.3,
          metalness: 0.7
        })
      : new THREE.MeshStandardMaterial({ 
          color, 
          roughness: 0.6, 
          metalness: 0.2,
          emissive: color,
          emissiveIntensity: 0.1
        });

    const geometry = new THREE.SphereGeometry(size * SIZE_SCALE, 32, 32);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.userData = {
      orbitRadius: distance,
      size: size * SIZE_SCALE,
    };
    
    // Add cyberpunk glow effect for planets
    if (!emissive) {
      const glowGeometry = new THREE.SphereGeometry(size * SIZE_SCALE * 1.1, 32, 32);
      const glowMaterial = new THREE.MeshBasicMaterial({
        color: color,
        transparent: true,
        opacity: 0.3
      });
      const glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
      mesh.add(glowMesh);
      mesh.userData.glow = glowMesh;
    }
    
    scene.add(mesh);
    return mesh;
  }

  // Add sun
  const sun = createPlanet('sun', rawSizes.sun, 0, colors.sun, true);
  sun.position.set(0, 0, 0);

  // Light source at sun center - Cyberpunk style
  const sunlight = new THREE.PointLight(colors.sun, 3, 1000);
  sunlight.position.set(0, 0, 0);
  scene.add(sunlight);

  // Add cyberpunk ambient light
  const ambientLight = new THREE.AmbientLight(0x00e5ff, 0.3); // Light blue ambient
  scene.add(ambientLight);

  // Add cyberpunk point lights
  const pointLight1 = new THREE.PointLight(0xb6f800, 0.5, 100); // Green point light
  pointLight1.position.set(20, 10, 20);
  scene.add(pointLight1);

  const pointLight2 = new THREE.PointLight(0xff4162, 0.3, 100); // Magenta point light
  pointLight2.position.set(-20, -10, -20);
  scene.add(pointLight2);

  // Add planets + safe orbit calculation
  const planets = [];
  let currentDistance = BASE_DISTANCE;

  planetNames.forEach((name, i) => {
    const size = rawSizes[name];
    const color = colors[name];
    
    // Each orbit distance = previous distance + current planet diameter + buffer (doubled)
    const safeMargin = (size * SIZE_SCALE * 2) + 2;
    currentDistance += safeMargin;
    
    const planet = createPlanet(name, size, currentDistance, color);
    planets.push(planet);
  });

  // Orbit rings - Cyberpunk style
  planets.forEach((planet, i) => {
    const orbitGeometry = new THREE.RingGeometry(planet.userData.orbitRadius - 0.1, planet.userData.orbitRadius + 0.1, 64);
    const orbitMaterial = new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide
    });
    const orbitRing = new THREE.Mesh(orbitGeometry, orbitMaterial);
    orbitRing.rotation.x = Math.PI / 2;
    scene.add(orbitRing);
  });

  // Add starry background - Cyberpunk style
  function addStars(num = 400) {
    const starsGeometry = new THREE.BufferGeometry();
    const starsMaterial = new THREE.PointsMaterial({
      color: 0x00e5ff,
      size: 0.5,
      transparent: true,
      opacity: 0.8
    });

    const starsVertices = [];
    const starsColors = [];

    // Build cumulative weights
    const weights = [0.4, 0.3, 0.2, 0.1]; // Weight distribution for different star sizes
    const cumulativeWeights = [];
    let cumulative = 0;
    weights.forEach(weight => {
      cumulative += weight;
      cumulativeWeights.push(cumulative);
    });

    for (let i = 0; i < num; i++) {
      // Random position, far from center
      const radius = 50 + Math.random() * 200;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 2;

      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta);
      const z = radius * Math.cos(phi);

      starsVertices.push(x, y, z);

      // Random color based on weights
      const rand = Math.random();
      let color;
      if (rand < cumulativeWeights[0]) {
        color = 0xff68ff; // Pink
      } else if (rand < cumulativeWeights[1]) {
        color = 0x00e5ff; // Light blue
      } else if (rand < cumulativeWeights[2]) {
        color = 0xb6f800; // Light green
      } else {
        color = 0xff4162; // Magenta
      }

      starsColors.push(
        (color >> 16) / 255,
        ((color >> 8) & 255) / 255,
        (color & 255) / 255
      );
    }

    starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
    starsGeometry.setAttribute('color', new THREE.Float32BufferAttribute(starsColors, 3));

    const stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);
  }

  addStars();

  // Camera and controls
  camera.position.set(0, 60, 160); // Doubled camera distance
  camera.lookAt(0, 0, 0);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.maxDistance = 300;
  controls.minDistance = 20;

  // Animation
  function animate() {
    requestAnimationFrame(animate);

    const time = Date.now() * 0.001;

    // Animate planets
    planets.forEach((planet, i) => {
      const angle = time * (0.2 + i * 0.03); // Different speeds
      const radius = planet.userData.orbitRadius;
      
      planet.position.x = Math.cos(angle) * radius;
      planet.position.z = Math.sin(angle) * radius;
      
      // Animate glow effect
      if (planet.userData.glow) {
        planet.userData.glow.material.opacity = 0.3 + Math.sin(time * 2 + i) * 0.15;
      }
    });

    // Animate point lights
    pointLight1.position.x = Math.sin(time * 0.5) * 30;
    pointLight1.position.z = Math.cos(time * 0.5) * 30;
    pointLight1.intensity = 0.5 + Math.sin(time * 2) * 0.2;

    pointLight2.position.x = Math.cos(time * 0.7) * 30;
    pointLight2.position.z = Math.sin(time * 0.7) * 30;
    pointLight2.intensity = 0.3 + Math.sin(time * 1.5) * 0.1;

    controls.update();
    renderer.render(scene, camera);
  }

  animate();
})();