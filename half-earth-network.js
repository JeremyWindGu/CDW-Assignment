const width = 960,
      height = 700;

const svg = d3.select("#network")
  .attr("width", width)
  .attr("height", height);

// Color mapping - based on tags field in CSV
const color = d3.scaleOrdinal()
  .domain(["Ecology", "Politics", "Education", "Technology", "Economy", "Justice", "Culture", "Geography", "Knowledge"])
  .range(["#4caf50", "#f44336", "#ff9800", "#2196f3", "#9c27b0", "#00bcd4", "#e91e63", "#795548", "#607d8b"]);

const iconMap = {
  "Culture": "img/culture.png",
  "Ecology": "img/ecology.png",
  "Economy": "img/economy.png",
  "Education": "img/education.png",
  "Geography": "img/geography.png",
  "Justice": "img/justice.png",
  "Knowledge": "img/knowledge.png",
  "Politics": "img/politics.png"
};

const tooltip = d3.select("body").append("div")
  .attr("class", "tooltip")
  .style("opacity", 0);

const simulation = d3.forceSimulation()
  .force("link", d3.forceLink().id(d => d.id).distance(160))
  .force("charge", d3.forceManyBody().strength(-350))
  .force("center", d3.forceCenter(width / 2, height / 2))
  .force("x", d3.forceX(width / 2).strength(0.05))
  .force("y", d3.forceY(height / 2).strength(0.05))
  .force("collide", d3.forceCollide(40));

function getTagColor(tags) {
  if (!tags) return "#999";
  const tagList = tags.split(",").map(t => t.trim());
  // Return the color of the first tag, if no match return gray
  for (let tag of tagList) {
    if (color.domain().includes(tag)) {
      return color(tag);
    }
  }
  return "#999";
}

// Load CSV data
Promise.all([
  d3.csv("Reclassified_Node_Table.csv"),
  d3.csv("Half_Earth_Socialism_Full_Edges.csv")
]).then(([nodesData, edgesData]) => {
  console.log("CSV data loaded successfully");
  console.log("Nodes data:", nodesData);
  console.log("Edges data:", edgesData);
  
  // Process node data
  const nodes = nodesData.map(d => ({
    id: d.id,
    name: d.name,
    description: d.description,
    tags: d.tags,
    keyFigures: d["key figures"], // Fix: Use correct column name
    supporters: d.supporters,
    critics: d.critics,
    startPeriod: d["start period"] // Fix: Use correct column name
  }));

  // Create a mapping from node names to node IDs for link processing
  const nodeNameToId = {};
  nodes.forEach(node => {
    nodeNameToId[node.name] = node.id;
  });
  
  // Process links using node IDs instead of names
  const links = edgesData
    .filter(d => nodeNameToId[d.Source] && nodeNameToId[d.Target]) // Only include links where both nodes exist
    .map(d => ({
      source: nodeNameToId[d.Source], // Now using node ID
      target: nodeNameToId[d.Target], // Now using node ID
      relationType: d.Relation_Type,
      direction: d.Direction,
      lineStyle: d.Line_Style
    }));

  console.log("Nodes loaded:", nodes.length);
  console.log("Links loaded:", links.length);
  
  // Validate data
  if (nodes.length === 0) {
    console.error("No nodes loaded!");
    return;
  }
  if (links.length === 0) {
    console.error("No links loaded!");
    return;
  }

  simulation.nodes(nodes);
  simulation.force("link").links(links);

  // Draw connection lines
  const link = svg.append("g")
    .attr("stroke", "#aaa")
    .attr("stroke-width", 1.5)
    .selectAll("line")
    .data(links)
    .join("line")
    .style("stroke-dasharray", d => d.lineStyle === "dashed" ? "5,5" : "none");

  // Create node groups
  const nodeGroup = svg.append("g")
    .selectAll("g")
    .data(nodes)
    .join("g")
    .call(drag(simulation));

  // Add node circles
  nodeGroup.append("circle")
    .attr("r", 8)
    .attr("fill", d => getTagColor(d.tags))
    .attr("stroke", "#fff")
    .attr("stroke-width", 2)
    .on("mouseover", (event, d) => {
      tooltip.transition().duration(200).style("opacity", 0.95);
      
      // Build image path
      const imagePath = `cards/${d.id}.png`;
      
      // Add debug information
      console.log("Node ID:", d.id);
      console.log("Image path:", imagePath);
      console.log("Node data:", d);
      
      // Test if image exists
      const img = new Image();
      img.onload = function() {
        console.log("Image loaded successfully:", imagePath);
      };
      img.onerror = function() {
        console.log("Image failed to load:", imagePath);
      };
      img.src = imagePath;
      
      tooltip.html(`
        <div style="text-align: center;">
          <img src="${imagePath}" alt="${d.name}" style="max-width: 200px; max-height: 150px; border-radius: 8px; margin-bottom: 10px;" onerror="console.log('Image failed to load:', this.src);" onload="console.log('Image loaded successfully:', this.src);">
          <strong style="font-size: 14px; color: #fff;">${d.name}</strong><br>
          <em style="font-size: 11px; color: #ccc; margin: 5px 0;">${d.description}</em><br><br>
          <div style="text-align: left; font-size: 11px;">
            <strong>Tags:</strong> ${d.tags || "None"}<br>
            <strong>Key Figures:</strong> ${d.keyFigures || "None"}<br>
            <strong>Supporters:</strong> ${d.supporters || "None"}<br>
            <strong>Critics:</strong> ${d.critics || "None"}<br>
            <strong>Start Period:</strong> ${d.startPeriod || "Unknown"}
          </div>
        </div>
      `)
      .style("left", `${event.pageX + 15}px`)
      .style("top", `${event.pageY - 20}px`);
    })
    .on("mouseout", () => {
      tooltip.transition().duration(300).style("opacity", 0);
    });

  // Add node labels
  nodeGroup.append("text")
    .text(d => d.name)
    .attr("text-anchor", "end")
    .attr("alignment-baseline", "middle")
    .attr("font-size", "11px")
    .attr("fill", "white")
    .attr("dx", 12)
    .attr("dy", 4)
    .style("font-weight", "500");

  // Add icons
  nodeGroup.each(function(d) {
    if (!d.tags) return;
    const tags = d.tags.split(",").map(tag => tag.trim());
    tags.forEach((tag, i) => {
      if (iconMap[tag]) {
        d3.select(this)
          .append("image")
          .attr("xlink:href", iconMap[tag])
          .attr("class", "icon")
          .attr("x", 12 + i * 22)
          .attr("y", -10)
          .attr("width", 16)
          .attr("height", 16);
      }
    });
  });

  // Simulation update
  simulation.on("tick", () => {
    link
      .attr("x1", d => d.source.x)
      .attr("y1", d => d.source.y)
      .attr("x2", d => d.target.x)
      .attr("y2", d => d.target.y);

    nodeGroup.attr("transform", d => {
      d.x = Math.max(20, Math.min(width - 20, d.x));
      d.y = Math.max(20, Math.min(height - 20, d.y));
      return `translate(${d.x},${d.y})`;
    });
  });

  // Create legend
  const legend = d3.select("#network-container")
    .append("div")
    .attr("class", "legend-container")
    .style("position", "absolute")
    .style("top", "10px")
    .style("right", "10px")
    .style("background", "rgba(255, 255, 255, 0.95)")
    .style("padding", "12px")
    .style("border-radius", "8px")
    .style("font-size", "12px")
    .style("max-width", "250px")
    .style("box-shadow", "0 2px 10px rgba(0,0,0,0.1)")
    .style("border", "1px solid #ddd")
    .style("z-index", "1000");
    
  console.log("Legend container created:", legend.node());
  console.log("Network container found:", d3.select("#network-container").node());
    
  // Add legend title
  legend.append("div")
    .style("font-weight", "bold")
    .style("margin-bottom", "8px")
    .style("font-size", "13px")
    .style("color", "#333")
    .text("Half-Earth Socialism Network");

  // Add tag legend
  Object.entries(iconMap).forEach(([label, url]) => {
    const item = legend.append("div")
      .attr("class", "legend-item")
      .style("display", "flex")
      .style("align-items", "center")
      .style("margin-bottom", "4px");
    item.append("img")
      .attr("src", url)
      .style("width", "16px")
      .style("height", "16px")
      .style("margin-right", "8px");
    item.append("span")
      .text(label)
      .style("font-size", "11px");
  });

  // Add color legend
  const colorLegend = [
    { color: "#4caf50", label: "Ecology" },
    { color: "#f44336", label: "Politics" },
    { color: "#ff9800", label: "Education" },
    { color: "#2196f3", label: "Technology" },
    { color: "#9c27b0", label: "Economy" },
    { color: "#00bcd4", label: "Justice" },
    { color: "#e91e63", label: "Culture" },
    { color: "#795548", label: "Geography" },
    { color: "#607d8b", label: "Knowledge" }
  ];

  colorLegend.forEach(({ color, label }) => {
    const item = legend.append("div")
      .attr("class", "legend-item")
      .style("display", "flex")
      .style("align-items", "center")
      .style("margin-bottom", "4px");
    item.append("div")
      .style("width", "12px")
      .style("height", "12px")
      .style("background-color", color)
      .style("border-radius", "50%")
      .style("margin-right", "8px");
    item.append("span")
      .text(label)
      .style("font-size", "11px");
  });

}).catch(error => {
  console.error("Error loading CSV data:", error);
});

function drag(simulation) {
  function dragstarted(event, d) {
    if (!event.active) simulation.alphaTarget(0.3).restart();
    d.fx = d.x;
    d.fy = d.y;
  }
  function dragged(event, d) {
    d.fx = event.x;
    d.fy = event.y;
  }
  function dragended(event, d) {
    if (!event.active) simulation.alphaTarget(0);
    d.fx = null;
    d.fy = null;
  }
  return d3.drag().on("start", dragstarted).on("drag", dragged).on("end", dragended);
}