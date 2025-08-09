  var sketch3 = function(p) {
  var canvasWidth = 800;
  var canvasHeight = 600;
  var zoom = 1;
  var offsetX = 0;
  var offsetY = 0;
  var isDragging = false;
  var lastMouseX, lastMouseY;
  var canvas;

  let linePaths = [];
  let lineThickness = 16;
  let spacing = 20;

  // Cyberpunk color palette
  const colors = {
    main1: [255, 104, 255],    // #ff68ff - pink
    main2: [0, 229, 255],      // #00e5ff - light blue
    secondary1: [182, 248, 0], // #b6f800 - light green
    secondary2: [255, 65, 98], // #ff4162 - magenta
    background: [10, 10, 10],  // Dark background
    grid: [0, 229, 255],       // Light blue grid
    lines: [255, 255, 255]     // White lines
  };

  p.setup = function() {
    canvas = p.createCanvas(canvasWidth, canvasHeight);
    canvas.parent('canvas-container-3');
    generateNonOverlappingLines();
    
    // Create refresh button
    createRefreshButton();
  };

  function createRefreshButton() {
    // Create button container
    let buttonContainer = p.createDiv('');
    buttonContainer.parent('canvas-container-3');
    buttonContainer.style('position', 'absolute');
    buttonContainer.style('top', '10px');
    buttonContainer.style('right', '10px');
    buttonContainer.style('z-index', '1000');

    // Create refresh button
    let refreshButton = p.createButton('Refresh');
    refreshButton.parent(buttonContainer);
    refreshButton.style('background', 'linear-gradient(135deg, rgba(255, 104, 255, 0.2) 0%, rgba(0, 229, 255, 0.2) 100%)');
    refreshButton.style('color', '#00e5ff');
    refreshButton.style('border', '1px solid rgba(0, 229, 255, 0.6)');
    refreshButton.style('padding', '0.5rem 1rem');
    refreshButton.style('border-radius', '8px');
    refreshButton.style('cursor', 'pointer');
    refreshButton.style('font-family', 'Roboto, sans-serif');
    refreshButton.style('font-weight', '700');
    refreshButton.style('font-size', '0.8rem');
    refreshButton.style('transition', 'all 0.3s ease');
    refreshButton.style('text-shadow', '0 0 8px rgba(0, 229, 255, 0.6)');
    refreshButton.style('box-shadow', '0 2px 10px rgba(0, 229, 255, 0.2), 0 0 20px rgba(255, 104, 255, 0.1)');
    refreshButton.style('backdrop-filter', 'blur(5px)');
    refreshButton.style('position', 'relative');
    refreshButton.style('overflow', 'hidden');
    refreshButton.style('outline', 'none');

    // Add hover effects
    refreshButton.mouseOver(function() {
      this.style('background', 'linear-gradient(135deg, rgba(255, 104, 255, 0.4) 0%, rgba(0, 229, 255, 0.4) 100%)');
      this.style('box-shadow', '0 4px 20px rgba(0, 229, 255, 0.4), 0 0 30px rgba(255, 104, 255, 0.2)');
      this.style('transform', 'translateY(-2px)');
      this.style('border-color', 'rgba(255, 104, 255, 0.8)');
      this.style('color', '#ff68ff');
      this.style('text-shadow', '0 0 12px rgba(255, 104, 255, 0.8)');
    });

    refreshButton.mouseOut(function() {
      this.style('background', 'linear-gradient(135deg, rgba(255, 104, 255, 0.2) 0%, rgba(0, 229, 255, 0.2) 100%)');
      this.style('box-shadow', '0 2px 10px rgba(0, 229, 255, 0.2), 0 0 20px rgba(255, 104, 255, 0.1)');
      this.style('transform', 'translateY(0)');
      this.style('border-color', 'rgba(0, 229, 255, 0.6)');
      this.style('color', '#00e5ff');
      this.style('text-shadow', '0 0 8px rgba(0, 229, 255, 0.6)');
    });

    // Add click functionality
    refreshButton.mousePressed(function() {
      // Add click animation
      this.style('transform', 'translateY(0) scale(0.95)');
      
      // Clear existing paths and regenerate
      linePaths = [];
      generateNonOverlappingLines();
      
      // Reset zoom and offset
      zoom = 1;
      offsetX = 0;
      offsetY = 0;
      
      // Reset transform after animation
      setTimeout(() => {
        this.style('transform', 'translateY(0) scale(1)');
      }, 150);
    });
  }

  function generateNonOverlappingLines() {
    let cols = p.width / spacing;
    let rows = p.height / spacing;
    let used = Array(p.floor(cols)).fill().map(() => Array(p.floor(rows)).fill(false));

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (used[x][y]) continue;
        let angle = p.random([0, p.HALF_PI, p.PI, p.PI + p.HALF_PI]);
        let len = p.floor(p.random(2, 5));

        let path = [];
        let dx = p.cos(angle);
        let dy = p.sin(angle);
        let valid = true;

        for (let i = 0; i < len; i++) {
          let cx = x + dx * i;
          let cy = y + dy * i;
          if (
            cx < 0 || cy < 0 || cx >= cols || cy >= rows ||
            used[p.floor(cx)][p.floor(cy)]
          ) {
            valid = false;
            break;
          }
          path.push([cx, cy]);
        }

        if (valid) {
          for (let [cx, cy] of path) {
            used[p.floor(cx)][p.floor(cy)] = true;
          }
          linePaths.push(path.map(([cx, cy]) => [cx * spacing + spacing / 2, cy * spacing + spacing / 2]));
        }
      }
    }
  }

  p.draw = function() {
    // Dark cyberpunk background
    p.background(colors.background[0], colors.background[1], colors.background[2]);
    p.translate(p.width / 2 + offsetX, p.height / 2 + offsetY);
    p.scale(zoom);
    p.translate(-p.width / 2, -p.height / 2);

    drawGrid();
    drawLinePattern();
  };

  function drawGrid() {
    // Draw grid with cyberpunk glow effect
    p.stroke(colors.grid[0], colors.grid[1], colors.grid[2], 40);
    p.strokeWeight(0.5);
    let step = 40;
    for (let x = 0; x <= p.width; x += step) {
      p.line(x, 0, x, p.height);
    }
    for (let y = 0; y <= p.height; y += step) {
      p.line(0, y, p.width, y);
    }
    
    // Add subtle glow effect for grid lines
    p.stroke(colors.grid[0], colors.grid[1], colors.grid[2], 20);
    p.strokeWeight(1);
    for (let x = 0; x <= p.width; x += step) {
      p.line(x, 0, x, p.height);
    }
    for (let y = 0; y <= p.height; y += step) {
      p.line(0, y, p.width, y);
    }
  }

  function drawLinePattern() {
    p.noFill();
    // Use cyberpunk colors for lines with some variation
    let lineColors = [
      [colors.main2[0], colors.main2[1], colors.main2[2]], // Light blue
      [colors.lines[0], colors.lines[1], colors.lines[2]], // White
      [colors.main1[0], colors.main1[1], colors.main1[2]]  // Pink
    ];
    
    p.strokeWeight(lineThickness);
    for (let i = 0; i < linePaths.length; i++) {
      let path = linePaths[i];
      let colorIndex = i % lineColors.length;
      let lineColor = lineColors[colorIndex];
      
      // Draw glow effect first
      p.stroke(lineColor[0], lineColor[1], lineColor[2], 30);
      p.strokeWeight(lineThickness + 4);
      p.beginShape();
      for (let [x, y] of path) {
        p.vertex(x, y);
      }
      p.endShape();
      
      // Draw main line
      p.stroke(lineColor[0], lineColor[1], lineColor[2], 240);
      p.strokeWeight(lineThickness);
      p.beginShape();
      for (let [x, y] of path) {
        p.vertex(x, y);
      }
      p.endShape();
    }
  }

  p.mouseWheel = function(event) {
    if (canvas && canvas.elt.matches(':hover')) {
      var zoomFactor = 1.05;
      if (event.delta > 0) {
        zoom /= zoomFactor;
      } else {
        zoom *= zoomFactor;
      }
      zoom = p.constrain(zoom, 0.2, 5);
      return false;
    }
  };

  p.mousePressed = function() {
    if (
      canvas && canvas.elt.matches(':hover') &&
      p.mouseButton === p.LEFT &&
      p.mouseX >= 0 && p.mouseX <= p.width &&
      p.mouseY >= 0 && p.mouseY <= p.height
    ) {
      isDragging = true;
      lastMouseX = p.mouseX;
      lastMouseY = p.mouseY;
    }
  };

  p.mouseDragged = function() {
    if (isDragging && canvas && canvas.elt.matches(':hover')) {
      offsetX += p.mouseX - lastMouseX;
      offsetY += p.mouseY - lastMouseY;
      lastMouseX = p.mouseX;
      lastMouseY = p.mouseY;
    }
  };

  p.mouseReleased = function() {
    isDragging = false;
  };
};

var myp5_3 = new p5(sketch3, 'canvas-container-3');