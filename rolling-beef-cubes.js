// three-sketch.js
// This script creates a Three.js scene with a rotating box on a wireframe grid

(function () {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, 800 / 400, 0.1, 1000);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(800, 400);
  renderer.setClearColor(0x0a0a0a); // Dark cyberpunk background

  document.getElementById('threejs-container-1').appendChild(renderer.domElement);

  // Cyberpunk color palette
  const colors = {
    main1: 0xff68ff,    // Pink
    main2: 0x00e5ff,    // Light blue
    secondary1: 0xb6f800, // Light green
    secondary2: 0xff4162, // Magenta
    background: 0x0a0a0a, // Dark background
    grid: 0x00e5ff       // Light blue grid
  };

  // Lighting - Cyberpunk style
  scene.add(new THREE.AmbientLight(colors.main2, 0.3)); // Light blue ambient
  const light = new THREE.DirectionalLight(colors.main1, 0.8); // Pink directional light
  light.position.set(5, 10, 7);
  scene.add(light);

  // Add cyberpunk glow effect
  const pointLight = new THREE.PointLight(colors.secondary1, 0.5, 20); // Green point light
  pointLight.position.set(0, 5, 0);
  scene.add(pointLight);

  // Add additional cyberpunk lighting
  const purpleLight = new THREE.PointLight(colors.secondary2, 0.3, 15); // Magenta point light
  purpleLight.position.set(-5, 3, -5);
  scene.add(purpleLight);

  // Grid with cyberpunk colors
  const gridHelper = new THREE.GridHelper(20, 20, colors.grid, colors.grid);
  gridHelper.material.opacity = 0.4;
  gridHelper.material.transparent = true;
  scene.add(gridHelper);

  // Add cyberpunk atmosphere particles
  const particleCount = 50;
  const particles = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  const colors_particles = new Float32Array(particleCount * 3);

  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 20;
    positions[i * 3 + 1] = Math.random() * 10;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 20;

    const color = new THREE.Color();
    color.setHSL(Math.random() * 0.3 + 0.7, 1, 0.5); // Pink to blue range
    colors_particles[i * 3] = color.r;
    colors_particles[i * 3 + 1] = color.g;
    colors_particles[i * 3 + 2] = color.b;
  }

  particles.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particles.setAttribute('color', new THREE.BufferAttribute(colors_particles, 3));

  const particleMaterial = new THREE.PointsMaterial({
    size: 0.1,
    vertexColors: true,
    transparent: true,
    opacity: 0.6
  });

  const particleSystem = new THREE.Points(particles, particleMaterial);
  scene.add(particleSystem);

  // Texture or color setup
  const useTexture = true; 
  const textureUrl = 'beef_texture.jpg';
  const cyberpunkColors = [colors.main1, colors.main2, colors.secondary1, colors.secondary2];

  const boxes = [];
  const rows = 5;
  const cols = 5;
  const spacing = 2;

  const createBox = (x, z, material) => {
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const box = new THREE.Mesh(geometry, material);
    box.position.set(x, 0.5, z);
    
    // Add cyberpunk glow effect
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: colors.main2,
      transparent: true,
      opacity: 0.3
    });
    const glowBox = new THREE.Mesh(geometry.clone(), glowMaterial);
    glowBox.position.copy(box.position);
    glowBox.scale.set(1.1, 1.1, 1.1);
    scene.add(glowBox);
    
    scene.add(box);
    boxes.push({ box: box, glow: glowBox });
  };

  if (useTexture) {
    const loader = new THREE.TextureLoader();
    loader.load(textureUrl, function (texture) {
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(1, 1);
      const material = new THREE.MeshPhongMaterial({ 
        map: texture, 
        shininess: 60,
        emissive: colors.main2,
        emissiveIntensity: 0.2
      });

      for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
          createBox((j - cols / 2) * spacing, (i - rows / 2) * spacing, material);
        }
      }
    });
  } else {
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const color = cyberpunkColors[(i * cols + j) % cyberpunkColors.length];
        const material = new THREE.MeshPhongMaterial({ 
          color: color, 
          shininess: 80,
          emissive: color,
          emissiveIntensity: 0.3
        });
        createBox((j - cols / 2) * spacing, (i - rows / 2) * spacing, material);
      }
    }
  }

  // Camera
  camera.position.set(5, 4, 6); 
  camera.lookAt(0, 0.5, 0);  

  // Animation
  function animate() {
    requestAnimationFrame(animate);
    
    // Animate boxes and their glow effects
    boxes.forEach((item, i) => {
      item.box.rotation.x += 0.01 + (i % 5) * 0.001;
      item.box.rotation.y += 0.01 + (i % 5) * 0.001;
      
      // Animate glow effect
      if (item.glow) {
        item.glow.rotation.copy(item.box.rotation);
        item.glow.material.opacity = 0.3 + Math.sin(Date.now() * 0.003 + i) * 0.1;
      }
    });

    // Animate particles
    if (particleSystem && particleSystem.geometry) {
      const positions = particleSystem.geometry.attributes.position.array;
      for (let i = 0; i < positions.length; i += 3) {
        positions[i + 1] += Math.sin(Date.now() * 0.001 + i) * 0.01;
        positions[i] += Math.cos(Date.now() * 0.001 + i) * 0.005;
        
        // Reset particles that go too high
        if (positions[i + 1] > 10) {
          positions[i + 1] = 0;
        }
      }
      particleSystem.geometry.attributes.position.needsUpdate = true;
    }

    // Animate point lights
    const time = Date.now() * 0.001;
    pointLight.position.x = Math.sin(time) * 3;
    pointLight.position.z = Math.cos(time) * 3;
    pointLight.intensity = 0.5 + Math.sin(time * 2) * 0.2;

    purpleLight.position.x = Math.cos(time * 0.7) * 5;
    purpleLight.position.z = Math.sin(time * 0.7) * 5;
    purpleLight.intensity = 0.3 + Math.sin(time * 1.5) * 0.1;

    renderer.render(scene, camera);
  }
  animate();
})();