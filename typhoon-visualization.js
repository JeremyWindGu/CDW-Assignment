(async function() { 

// 0. Canvas setup
  // 0.1 Define margins and size
  const container = d3.select('#d3-container-typhoon');
  const containerWidth = container.node().getBoundingClientRect().width || 900;
  const margin = { top: 40, right: 60, bottom: 60, left: 60 };
  const width = Math.min(containerWidth - margin.left - margin.right, 900);
  const height = 500 - margin.top - margin.bottom;
  
  console.log('Container width:', containerWidth);
  console.log('Calculated width:', width);
  console.log('Calculated height:', height);

  // Cyberpunk color palette
  const cyberpunkColors = {
    main1: "#ff68ff",    // Pink
    main2: "#00e5ff",    // Light blue
    secondary1: "#b6f800", // Light green
    secondary2: "#ff4162", // Magenta
    background: "#0a0a0a", // Dark background
    text: "#00e5ff"       // Light blue text
  };

  // 0.2 Create SVG container
  const svg = d3.select('#d3-container-typhoon')
    .append('svg')
    .attr('width', '100%')
    .attr('height', height + margin.top + margin.bottom)
    .attr('viewBox', `0 0 ${width + margin.left + margin.right} ${height + margin.top + margin.bottom}`)
    .style('max-width', '100%')
    .style('background', cyberpunkColors.background)
    .append('g')
    .attr('transform', `translate(${margin.left}, ${margin.top})`);

// 1. Data loading and preprocessing
  // 1.1 Load data file
  const response = await fetch('CH2024BST.txt');
  const rawText = await response.text();
  // 1.2 Split raw text into lines
  const lines = rawText.trim().split('\n');
  const storms = [];
  let currentStorm = null;
  // 1.3 Parse storm and point data
    // 1.3.1 Line starting with '66666' marks a new storm record
  lines.forEach(line => {
    if (line.startsWith('66666')) {
      if (currentStorm) storms.push(currentStorm);
      const name = line.slice(30, 60).trim();
      currentStorm = { name, points: [] };
    // 1.3.2 Otherwise, parse specific meteorological observation data points
    } else if (currentStorm) {
      const dateStr = line.slice(0, 10);       // Date string
      const category = parseInt(line.slice(11, 12), 10); // Typhoon category
      const lat = parseInt(line.slice(13, 16), 10) / 10; // Latitude
      const lon = parseInt(line.slice(17, 21), 10) / 10; // Longitude
      const pressure = parseInt(line.slice(22, 26), 10); // Pressure
      const wind = parseInt(line.slice(32, 35), 10);     // Wind speed
      // Convert date string to JS Date object
      const date = new Date(
        dateStr.slice(0, 4) + '-' +
        dateStr.slice(4, 6) + '-' +
        dateStr.slice(6, 8) + 'T' +
        dateStr.slice(8, 10) + ':00'
      );
      currentStorm.points.push({ date, lat, lon, pressure, wind, category });
    }
  });
  // 1.3.3 Ensure the last typhoon data is also added
  if (currentStorm) storms.push(currentStorm);

// 2. Extract key data points when wind speed is maximum
  const events = storms.map(storm => {
    const maxPoint = storm.points.reduce((a, b) => (a.wind > b.wind ? a : b));
    return {
      name: storm.name,
      date: maxPoint.date,
      wind: maxPoint.wind,
      pressure: maxPoint.pressure,
      lat: maxPoint.lat,
      lon: maxPoint.lon,
      category: maxPoint.category
    };
  });

// 3. Create scales
  // 3.1 Time scale
  const timeScale = d3.scaleTime()
    .domain(d3.extent(events, d => d.date))
    .range([0, width]);

  // 3.2 Latitude scale
  const latScale = d3.scaleLinear()
    .domain(d3.extent(events, d => d.lat))
    .range([height - 50, 50]);

  // 3.3 Color scale - Cyberpunk style
  const colorScale = d3.scaleSequential()
    .interpolator(d3.interpolate(cyberpunkColors.main2, cyberpunkColors.main1))
    .domain(d3.extent(events, d => d.pressure));

  // 3.4 Wind size scale
  const windSizeScale = d3.scaleSqrt()
    .domain(d3.extent(events, d => d.wind))
    .range([4, 16]);

// 4. Draw axes
  // 4.1 Create time axis - Cyberpunk style
  const xAxis = d3.axisBottom(timeScale).tickFormat(d3.timeFormat('%b %d'));
  svg.append('g')
    .attr('transform', `translate(0, ${height - 50})`)
    .style('color', cyberpunkColors.main2)
    .call(xAxis)
    .selectAll('text')
    .style('fill', cyberpunkColors.main2)
    .style('font-size', '12px')
    .style('text-shadow', `0 0 5px ${cyberpunkColors.main2}`);

  // 4.2 x-axis title - Cyberpunk style
  svg.append('text')
    .attr('x', width / 2)
    .attr('y', height - 10)
    .attr('text-anchor', 'middle')
    .style('fill', cyberpunkColors.secondary1)
    .style('font-size', '14px')
    .style('font-weight', 'bold')
    .style('text-shadow', `0 0 8px ${cyberpunkColors.secondary1}`)
    .text('Typhoon Peak Dates (2024)');

  // 4.3 Create latitude axis - Cyberpunk style
  const yAxis = d3.axisLeft(latScale).ticks(6);
  svg.append('g')
    .style('color', cyberpunkColors.main2)
    .call(yAxis)
    .selectAll('text')
    .style('fill', cyberpunkColors.main2)
    .style('font-size', '12px')
    .style('text-shadow', `0 0 5px ${cyberpunkColors.main2}`);

  // 4.4 y-axis title - Cyberpunk style
  svg.append('text')
    .attr('transform', 'rotate(-90)')
    .attr('x', -height / 2)
    .attr('y', -40)
    .attr('text-anchor', 'middle')
    .style('fill', cyberpunkColors.secondary1)
    .style('font-size', '14px')
    .style('font-weight', 'bold')
    .style('text-shadow', `0 0 8px ${cyberpunkColors.secondary1}`)
    .text('Latitude (°N)');

  // 4.5 Draw storm track as lines, color represents pressure
  storms.forEach(storm => {
    for (let i = 0; i < storm.points.length - 1; i++) {
      const p1 = storm.points[i];
      const p2 = storm.points[i + 1];

      svg.append('line')
        .attr('x1', timeScale(p1.date))
        .attr('y1', latScale(p1.lat))
        .attr('x2', timeScale(p2.date))
        .attr('y2', latScale(p2.lat))
        .attr('stroke', colorScale(p1.pressure)) // Use pressure of p1
        .attr('stroke-width', 2)
        .attr('opacity', 0.6)
        .style('filter', `drop-shadow(0 0 3px ${colorScale(p1.pressure)})`);
    }
  });

// 5. Draw peak wind data points
  svg.selectAll('circle')
    .data(events)
    .enter()
    .append('circle')
    .attr('cx', d => timeScale(d.date))       // x // Time
    .attr('cy', d => latScale(d.lat))         // y // Latitude
    .attr('r', d => windSizeScale(d.wind))    // Radius by wind
    .attr('fill', d => colorScale(d.pressure))// Fill by pressure
    .style('opacity', 0.8)                    // Semi-transparent
    .attr('stroke', cyberpunkColors.main2)   // Light border
    .attr('stroke-width', 2)                  // Border width
    .style('filter', d => `drop-shadow(0 0 8px ${colorScale(d.pressure)})`)

    // Tooltip on hover
    .on('mouseover', function(event, d) {
      tooltip.transition().duration(200).style('opacity', 1);
      tooltip.html(`
        <div style="background: rgba(10, 10, 10, 0.95); color: ${cyberpunkColors.main2}; border: 1px solid ${cyberpunkColors.main2}; border-radius: 8px; padding: 12px; box-shadow: 0 0 20px ${cyberpunkColors.main2}40; backdrop-filter: blur(10px);">
          <strong style="color: ${cyberpunkColors.secondary1}; text-shadow: 0 0 5px ${cyberpunkColors.secondary1};">${d.name}</strong><br>
          <span style="color: ${cyberpunkColors.main2};">Date: ${d3.timeFormat('%Y-%m-%d %H:%M')(d.date)}</span><br>
          <span style="color: ${cyberpunkColors.main2};">Wind: ${d.wind} m/s</span><br>
          <span style="color: ${cyberpunkColors.main2};">Pressure: ${d.pressure} hPa</span><br>
          <span style="color: ${cyberpunkColors.main2};">Lat/Lon: ${d.lat}, ${d.lon}</span><br>
          <span style="color: ${cyberpunkColors.main2};">Category: ${d.category}</span>
        </div>
      `)
      .style('left', (event.pageX + 10) + 'px')
      .style('top', (event.pageY - 20) + 'px');
    })
    .on('mouseout', function() {
      tooltip.transition().duration(200).style('opacity', 0);
    });

  // Add typhoon category label
  svg.selectAll('.typhoon-label')
    .data(events)
    .enter()
    .append('text')
    .attr('class', 'typhoon-label')
    .attr('x', d => timeScale(d.date))
    .attr('y', d => latScale(d.lat) + 4)      // Vertical adjust
    .attr('text-anchor', 'middle')            // Centered text
    .style('fill', cyberpunkColors.main2)     // Light blue text
    .style('font-size', '12px')               // Font size
    .style('font-weight', 'bold')             // Font weight
    .style('text-shadow', `0 0 5px ${cyberpunkColors.main2}`) // Text shadow
    .style('pointer-events', 'none')          // Ignore pointer
    .text(d => d.category);                   // Show category

// 6. Initialize hidden tooltip - Cyberpunk style
  const tooltip = d3.select('#d3-container-typhoon')
    .append('div')
    .attr('class', 'tooltip')
    .style('position', 'absolute')            // Absolute position
    .style('background', 'rgba(10, 10, 10, 0.95)') // Background black
    .style('color', cyberpunkColors.main2)    // Light blue text
    .style('padding', '8px 12px')             // Padding
    .style('border-radius', '8px')            // Border radius
    .style('border', `1px solid ${cyberpunkColors.main2}`) // Border
    .style('box-shadow', `0 0 20px ${cyberpunkColors.main2}40`) // Shadow
    .style('backdrop-filter', 'blur(10px)')   // Backdrop blur
    .style('font-size', '12px')               // Font size
    .style('font-family', "'Roboto', sans-serif") // Font family
    .style('opacity', 0);                     // Hidden by default

})();