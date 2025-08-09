var sketchArt = function(p) {
  var canvasWidth = 800;
  var canvasHeight = 400;
  var gridSpacing = 40;

  let xScale = 0.02;
  let yScale = 0.02;
  let offset = 0;

  // Cyberpunk color palette
  const colors = {
    main1: [255, 104, 255],    // #ff68ff - pink
    main2: [0, 229, 255],      // #00e5ff - light blue
    secondary1: [182, 248, 0], // #b6f800 - light green
    secondary2: [255, 65, 98], // #ff4162 - magenta
    background: [10, 10, 10],  // Dark background
    grid: [0, 229, 255]        // Light blue grid
  };

  p.setup = function() {
    let canvas = p.createCanvas(canvasWidth, canvasHeight);
    canvas.parent('canvas-container-1');
    p.noLoop();
    
    // Create refresh button
    createRefreshButton();
  };

  p.draw = function() {
    // Dark background matching the page
    p.background(colors.background[0], colors.background[1], colors.background[2]);

    drawDotNoiseGrid();
    drawGrid();
    drawPrimitives();
  };

  function createRefreshButton() {
    // Create button container
    let buttonContainer = p.createDiv('');
    buttonContainer.parent('canvas-container-1');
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
      
      // Redraw the canvas with new random elements
      p.redraw();
      
      // Reset transform after animation
      setTimeout(() => {
        this.style('transform', 'translateY(0) scale(1)');
      }, 150);
    });
  }

  function drawGrid() {
    p.stroke(colors.grid[0], colors.grid[1], colors.grid[2], 50);
    p.strokeWeight(1);
    for (let x = 0; x <= p.width; x += gridSpacing) {
      p.line(x, 0, x, p.height);
    }
    for (let y = 0; y <= p.height; y += gridSpacing) {
      p.line(0, y, p.width, y);
    }
  }

  function drawPrimitives() {
    p.noStroke();
    const shapeCount = 60;

    for (let i = 0; i < shapeCount; i++) {
      let x = p.random(50, p.width - 50);
      let y = p.random(50, p.height - 50);
      let size = p.random(20, 100);
      let alpha = p.random(120, 255);
      let shapeType = p.floor(p.random(4));  // 0=rect, 1=ellipse, 2=triangle, 3=line

      // Use cyberpunk color palette
      let colorChoices = [colors.main1, colors.main2, colors.secondary1, colors.secondary2];
      let selectedColor = colorChoices[p.floor(p.random(colorChoices.length))];
      let c = p.color(selectedColor[0], selectedColor[1], selectedColor[2], alpha);

      p.fill(c);
      p.stroke(c);
      p.strokeWeight(p.random(1, 3));

      // Use push/pop to allow rotation
      p.push();
      p.translate(x, y);
      p.rotate(p.random(p.TWO_PI));

      if (shapeType === 0) {
        // Rectangle
        p.rect(0, 0, size, size * p.random(0.3, 1));
      } else if (shapeType === 1) {
        // Ellipse
        p.ellipse(0, 0, size, size * p.random(0.5, 1.2));
      } else if (shapeType === 2) {
        // Triangle
        let h = size * p.random(0.5, 1.2);
        p.triangle(
          -size / 2, h / 2,
          0, -h / 2,
          size / 2, h / 2
        );
      } else if (shapeType === 3) {
        // Line (transparent geometric feel)
        p.line(0, 0, size, 0);
      }

      p.pop();
    }
  }

  function drawDotNoiseGrid() {
    p.noStroke();
    
    let gap = 20;
    for (let x = gap / 2; x < canvasWidth; x += gap) {
      for (let y = gap / 2; y < canvasHeight; y += gap) {
        let noiseValue = p.noise((x + offset) * xScale, (y + offset) * yScale);
        let diameter = noiseValue * gap;
        // Add transparency based on noise value
        let alpha = p.map(noiseValue, 0, 1, 30, 150);
        p.fill(colors.main2[0], colors.main2[1], colors.main2[2], alpha);
        p.circle(x, y, diameter);
      }
    }
  }
};

var myp5_art = new p5(sketchArt, 'canvas-container-1');