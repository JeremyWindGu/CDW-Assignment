(function () {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 800 / 400, 0.1, 100);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(800, 400);
  renderer.setClearColor(0x0a0a0a); // Dark cyberpunk background
  document.getElementById('threejs-container-3').appendChild(renderer.domElement);

  // Cyberpunk color palette
  const colors = {
    main1: 0xff68ff,    // Pink
    main2: 0x00e5ff,    // Light blue
    secondary1: 0xb6f800, // Light green
    secondary2: 0xff4162, // Magenta
    background: 0x0a0a0a, // Dark background
  };

  scene.fog = new THREE.Fog(colors.background, 3, 20);

  const ambientLight = new THREE.AmbientLight(colors.main2, 0.3); // Light blue ambient
  scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(colors.main1, 0.8); // Pink directional light
  directionalLight.position.set(5, 10, 7);
  scene.add(directionalLight);

  // Add cyberpunk point lights
  const pointLight1 = new THREE.PointLight(colors.secondary1, 0.5, 20); // Green point light
  pointLight1.position.set(10, 15, 10);
  scene.add(pointLight1);

  const pointLight2 = new THREE.PointLight(colors.secondary2, 0.3, 15); // Magenta point light
  pointLight2.position.set(-10, 10, -10);
  scene.add(pointLight2);

  // Cyberpunk materials with emissive properties
  const grassMat = new THREE.MeshStandardMaterial({ 
    color: colors.secondary1,
    roughness: 0.7,
    metalness: 0.1,
    emissive: colors.secondary1,
    emissiveIntensity: 0.1
  });
  const dirtMat = new THREE.MeshStandardMaterial({ 
    color: 0x4a4a4a,
    roughness: 0.8,
    metalness: 0.0,
    emissive: colors.main2,
    emissiveIntensity: 0.05
  });
  const stoneMat = new THREE.MeshStandardMaterial({ 
    color: 0x666666,
    roughness: 0.9,
    metalness: 0.0,
    emissive: colors.main2,
    emissiveIntensity: 0.05
  });
  const woodMat = new THREE.MeshStandardMaterial({ 
    color: 0x8B4513,
    roughness: 0.6,
    metalness: 0.1,
    emissive: colors.secondary1,
    emissiveIntensity: 0.1
  });
  const sandMat = new THREE.MeshStandardMaterial({ 
    color: 0xd4af37,
    roughness: 0.7,
    metalness: 0.0,
    emissive: colors.main1,
    emissiveIntensity: 0.1
  });
  const leafMat = new THREE.MeshStandardMaterial({ 
    color: colors.secondary1,
    roughness: 0.5,
    metalness: 0.0,
    emissive: colors.secondary1,
    emissiveIntensity: 0.2
  });

  function createBlock(x, y, z, mat) {
    const cube = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mat);
    cube.position.set(x, y, z);
    
    // Add outline effect with enhanced visibility
    const edges = new THREE.EdgesGeometry(cube.geometry);
    const outlineMaterial = new THREE.LineBasicMaterial({ 
      color: colors.main2,
      transparent: true,
      opacity: 0.9,
      linewidth: 2
    });
    const outline = new THREE.LineSegments(edges, outlineMaterial);
    outline.position.copy(cube.position);
    scene.add(outline);
    
    // Add glow effect for certain blocks
    if (mat === grassMat || mat === leafMat) {
      const glowGeometry = new THREE.BoxGeometry(1.05, 1.05, 1.05);
      const glowMaterial = new THREE.MeshBasicMaterial({
        color: colors.secondary1,
        transparent: true,
        opacity: 0.3
      });
      const glowCube = new THREE.Mesh(glowGeometry, glowMaterial);
      glowCube.position.copy(cube.position);
      scene.add(glowCube);
      cube.userData.glow = glowCube;
    }
    
    scene.add(cube);
    return { cube, outline };
  }

  // Create terrain
  const blocks = [];
  const size = 8;
  
  for (let x = -size; x < size; x++) {
    for (let z = -size; z < size; z++) {
      // Create ground layer
      const height = Math.floor(Math.random() * 3);
      for (let y = 0; y <= height; y++) {
        let material;
        if (y === 0) {
          material = Math.random() > 0.3 ? grassMat : dirtMat;
        } else if (y === height) {
          material = Math.random() > 0.7 ? grassMat : dirtMat;
        } else {
          material = Math.random() > 0.5 ? dirtMat : stoneMat;
        }
        
        const block = createBlock(x, y, z, material);
        blocks.push(block);
      }
    }
  }

  // Add some trees
  for (let i = 0; i < 5; i++) {
    const x = Math.random() * 16 - 8;
    const z = Math.random() * 16 - 8;
    const y = 1;
    
    // Tree trunk
    for (let j = 0; j < 3; j++) {
      const trunkBlock = createBlock(x, y + j, z, woodMat);
      blocks.push(trunkBlock);
    }
    
    // Tree leaves
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        for (let dy = 0; dy <= 2; dy++) {
          if (Math.random() > 0.3) {
            const leafBlock = createBlock(x + dx, y + 3 + dy, z + dz, leafMat);
            blocks.push(leafBlock);
          }
        }
      }
    }
  }

  // Add some sand patches
  for (let i = 0; i < 3; i++) {
    const centerX = Math.random() * 16 - 8;
    const centerZ = Math.random() * 16 - 8;
    
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.random() > 0.5) {
          const sandBlock = createBlock(centerX + dx, 0, centerZ + dz, sandMat);
          blocks.push(sandBlock);
        }
      }
    }
  }

  camera.position.set(15, 15, 15);
  camera.lookAt(0, 0, 0);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.maxDistance = 30;
  controls.minDistance = 5;

  function animate() {
    requestAnimationFrame(animate);

    // Animate cyberpunk lights
    const time = Date.now() * 0.001;
    pointLight1.position.x = Math.sin(time) * 10 + 10;
    pointLight1.position.z = Math.cos(time) * 10 + 10;
    pointLight1.intensity = 0.5 + Math.sin(time * 2) * 0.2;

    pointLight2.position.x = Math.cos(time * 0.7) * 10 - 10;
    pointLight2.position.z = Math.sin(time * 0.7) * 10 - 10;
    pointLight2.intensity = 0.3 + Math.sin(time * 1.5) * 0.1;

    // Animate glow effects
    blocks.forEach((block, i) => {
      if (block.cube.userData.glow) {
        block.cube.userData.glow.material.opacity = 0.3 + Math.sin(Date.now() * 0.003 + i) * 0.15;
      }
    });

    controls.update();
    renderer.render(scene, camera);
  }

  animate();
})();