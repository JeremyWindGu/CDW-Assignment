var sketch2 = function(p) {
  var bars = [];
  var numBars = 20;
  var barWidth = 30;
  var barHeight = 80;
  var speedRange = [2, 6];
  
  // Cyberpunk color palette
  const colors = {
    main1: [255, 104, 255],    // #ff68ff - pink
    main2: [0, 229, 255],      // #00e5ff - light blue
    secondary1: [182, 248, 0], // #b6f800 - light green
    secondary2: [255, 65, 98], // #ff4162 - magenta
    background: [10, 10, 10],  // Dark background
    metal1: [255, 104, 255],   // Pink metallic
    metal2: [0, 229, 255],     // Light blue metallic
    metal3: [182, 248, 0]      // Light green metallic
  };
  
  // Letter frequency simulation (from high to low):
  // Based on common English letter frequency table
  var frequencyWeightedLetters = (
    'eeeeeeeeeeeeeeettttttttttaaaaaaaaaooooooooiiiiiiiinnnnnnnnssssssrrrrrr' +
    'hhhhhhdddddllllluuuumccyfwgpbvkjxqz'
  ).split('');

  var metalColors = [
    p.color(colors.metal1[0], colors.metal1[1], colors.metal1[2], 200),   // Pink metallic
    p.color(colors.metal2[0], colors.metal2[1], colors.metal2[2], 200),   // Light blue metallic
    p.color(colors.metal3[0], colors.metal3[1], colors.metal3[2], 200)    // Light green metallic
  ];

  p.setup = function() {
    var canvas = p.createCanvas(800, 400);
    canvas.parent('canvas-container-2');
    p.textAlign(p.CENTER, p.CENTER);
    p.textFont('monospace');
    p.textSize(32);

    let spacing = p.width / numBars;

    // Initialize bars with random positions and properties
    for (let i = 0; i < numBars; i++) {
      let bar = {
        x: i * spacing + (spacing - barWidth) / 2,
        y: p.random(-p.height, 0),
        speed: p.random(speedRange[0], speedRange[1]),
        color: metalColors[p.floor(p.random(metalColors.length))],
        letter: randomLetter()
      };
      bars.push(bar);
    }
  };

  function drawMetalBar(x, y, w, h, baseColor) {
    // 1️⃣ Base color: Remove rounded corners
    p.noStroke();
    p.fill(baseColor);
    p.rect(x, y, w, h);  // No rounded corners → enhance metallic hard feel

    // 2️⃣ Left slope highlight (simulate edge reflection)
    let leftGrad = p.drawingContext.createLinearGradient(x, 0, x + w * 0.15, 0);
    leftGrad.addColorStop(0, 'rgba(255,255,255,0.4)');
    leftGrad.addColorStop(1, 'rgba(0,0,0,0)');
    p.drawingContext.fillStyle = leftGrad;
    p.rect(x, y, w * 0.15, h);

    // 3️⃣ Right slope shadow (simulate 3D shadow side)
    let rightGrad = p.drawingContext.createLinearGradient(x + w * 0.85, 0, x + w, 0);
    rightGrad.addColorStop(0, 'rgba(0,0,0,0)');
    rightGrad.addColorStop(1, 'rgba(0,0,0,0.5)');
    p.drawingContext.fillStyle = rightGrad;
    p.rect(x + w * 0.85, y, w * 0.15, h);

    // 4️⃣ Central slightly bright main surface (metallic surface reflection)
    let centerGrad = p.drawingContext.createLinearGradient(x, y, x, y + h);
    centerGrad.addColorStop(0, 'rgba(255,255,255,0.25)');
    centerGrad.addColorStop(0.5, 'rgba(255,255,255,0)');
    centerGrad.addColorStop(1, 'rgba(0,0,0,0.25)');
    p.drawingContext.fillStyle = centerGrad;
    p.rect(x, y, w, h);

    // 5️⃣ Brushed texture (horizontal lines)
    p.stroke(255, 255, 255, 25);
    p.strokeWeight(0.5);
    for (let i = 0; i < h; i += 3) {
      let jitter = p.random(-0.5, 0.5);
      p.line(x + 2, y + i + jitter, x + w - 2, y + i + jitter);
    }

    p.noStroke(); // Restore no stroke
  }

  p.draw = function() {
    // Dark cyberpunk background
    p.background(colors.background[0], colors.background[1], colors.background[2]);

    // Add horizontal brushed texture (dark grid)
    p.stroke(colors.main2[0], colors.main2[1], colors.main2[2], 40);
    p.strokeWeight(0.5);
    for (let i = 0; i < p.height; i += 4) {
      let jitter = p.random(-1, 1);
      p.line(0, i + jitter, p.width, i + jitter);
    }

    // Draw track grooves (one vertical shallow groove for each bar)
    p.stroke(colors.main2[0], colors.main2[1], colors.main2[2], 40);
    p.strokeWeight(1);
    for (let i = 0; i < numBars; i++) {
      let x = i * (p.width / numBars) + (p.width / numBars - barWidth) / 2 + barWidth/2;
      let gradient = p.drawingContext.createLinearGradient(x - 2, 0, x + 2, 0);
      gradient.addColorStop(0, `rgba(${colors.main2[0]}, ${colors.main2[1]}, ${colors.main2[2]}, 0.4)`);
      gradient.addColorStop(1, `rgba(${colors.main1[0]}, ${colors.main1[1]}, ${colors.main1[2]}, 0.15)`);
      p.drawingContext.fillStyle = gradient;
      p.rect(x - 2, 0, 4, p.height);
    }

    // Update and draw bars
    for (let i = 0; i < bars.length; i++) {
      let bar = bars[i];
      bar.y += bar.speed;

      // Reset bar position when it goes off screen
      if (bar.y > p.height + barHeight) {
        bar.y = p.random(-barHeight, 0);
        bar.letter = randomLetter();  // Re-randomize letter
      }

      // Draw metal bar
      drawMetalBar(bar.x, bar.y, barWidth, barHeight, bar.color);

      // Draw letter with pressed-in carving effect: dark main letter + bright outline
      p.textAlign(p.CENTER, p.CENTER);
      p.textSize(24);

      // 1️⃣ Dark shadow with slight offset (bottom pressed-in feeling)
      p.fill(colors.background[0], colors.background[1], colors.background[2], 180);
      p.text(bar.letter, bar.x + barWidth/2 + 1, bar.y + barHeight/2 + 1);

      // 2️⃣ Bright outline with slight offset (top-right light reflection edge)
      p.fill(255, 255, 255, 220);
      p.text(bar.letter, bar.x + barWidth/2 - 1, bar.y + barHeight/2 - 1);

      // 3️⃣ Middle main letter (cyberpunk color pressed feeling)
      p.fill(colors.main2[0], colors.main2[1], colors.main2[2]);
      p.text(bar.letter, bar.x + barWidth/2, bar.y + barHeight/2);
    }
  };

  function randomLetter() {
    // Randomly select a letter from the frequency table
    return frequencyWeightedLetters[p.floor(p.random(frequencyWeightedLetters.length))];
  }
};

var myp5_2 = new p5(sketch2, 'canvas-container-2');