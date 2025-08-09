
    mapboxgl.accessToken = 'pk.eyJ1IjoiamVyZW15d2luZGd1IiwiYSI6ImNtY3UxMGdoOTAxcGEyaW9xMGJheW5ybzEifQ.3awWC_TU0b4RdbVmRnaf5g';

    console.log('Mapbox GL JS version:', mapboxgl.version);

    const map = new mapboxgl.Map({
    container: 'mapbox-container-1',
    style: 'mapbox://styles/jeremywindgu/cmdcheip8017901qn9pic9hx0',
    center: [-74.006, 40.7128],
    zoom: 11,
    pitch: 0,
    bearing: 0
    });

    map.on('load', () => {
        console.log('Map loaded successfully');

        // Test: First add a simple point layer to verify data loading
        fetch('MTAS.geojson')
            .then(res => {
                if (!res.ok) {
                    throw new Error(`HTTP error! status: ${res.status}`);
                }
                return res.json();
            })
            .then(data => {
                console.log('GeoJSON data loaded:', data.features.length, 'features');
                
                // Add data source
                map.addSource('stations', {
                    type: 'geojson',
                    data: data
                });

                // Add fill layer
                map.addLayer({
                    id: 'station-fill',
                    type: 'fill',
                    source: 'stations',
                    paint: {
                        'fill-color': '#FFD600',
                        'fill-opacity': 0.6,
                        'fill-outline-color': '#FF6F00',
                        'fill-outline-width': 2
                    }
                });

                // Add outline layer
                map.addLayer({
                    id: 'station-outline',
                    type: 'line',
                    source: 'stations',
                    paint: {
                        'line-color': '#FF6F00',
                        'line-width': 3
                    }
                });

                console.log('Layers added successfully');

                // Add click event
                map.on('click', 'station-fill', (e) => {
                    const p = e.features[0].properties;
                    new mapboxgl.Popup()
                        .setLngLat(e.lngLat)
                        .setHTML(`<strong>${p.station_na || 'Unknown Station'}</strong>`)
                        .addTo(map);
                });

                // Add mouse interaction
                map.on('mouseenter', 'station-fill', () => {
                    map.getCanvas().style.cursor = 'pointer';
                });
                
                map.on('mouseleave', 'station-fill', () => {
                    map.getCanvas().style.cursor = '';
                });

                // Add markers for each station
                let markerCount = 0;
                data.features.forEach((f, index) => {
                    if (f.geometry && f.geometry.type === 'MultiPolygon') {
                        try {
                            // Calculate centroid
                            const centroid = turf.centroid(f);
                            const coords = centroid.geometry.coordinates;
                            const name = f.properties.station_na || 'Unknown Station';
                            
                            // Create marker
                            new mapboxgl.Marker({ color: '#666', scale: 0.3 })
                                .setLngLat(coords)
                                .setPopup(new mapboxgl.Popup().setHTML(`<h3>${name}</h3>`))
                                .addTo(map);
                            markerCount++;
                        } catch (error) {
                            console.error('Error processing feature', index, error);
                        }
                    }
                });
                console.log('Markers added successfully:', markerCount, 'markers');
            })
            .catch(error => {
                console.error('Error loading GeoJSON data:', error);
            });
    });

    // Button functionality binding
    document.getElementById('zoomIn').addEventListener('click', () => {
        map.zoomIn();
    });

    document.getElementById('zoomOut').addEventListener('click', () => {
        map.zoomOut();
    });

    document.getElementById('resetView').addEventListener('click', () => {
        map.flyTo({
            center: [-74.006, 40.7128],
            zoom: 11,
            pitch: 0,
            bearing: 0,
            duration: 2000
        });
    });