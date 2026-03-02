// ===== Map Setup =====
const map = L.map('map', { maxZoom: 19 }).setView([0, 0], 2);

let userLat = null;
let userLon = null;
const placeMarkers = L.markerClusterGroup();
map.addLayer(placeMarkers);

// Add OpenStreetMap tiles
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19
}).addTo(map);

// ===== DOM References =====
const typeSelect = document.getElementById('type');
const statusBar = document.getElementById('status-bar');
const statusText = document.getElementById('status-text');
const searchInput = document.getElementById('search-input');
const suggestions = document.getElementById('suggestions');
let searchTimeout = null;

// ===== Haversine Distance =====
function getDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c * 10) / 10; // distance in km, 1 decimal
}

// ===== Status Helpers =====
function setStatus(message, state) {
    statusText.textContent = message;
    statusBar.className = 'status-bar';
    if (state) statusBar.classList.add(state);
}

// ===== Load Places =====
async function loadPlaces(lat, lon) {
    const type = typeSelect.value;
    setStatus('Searching for nearby places...', 'loading');

    try {
        const response = await fetch(`/api/places?lat=${lat}&lon=${lon}&type=${type}`);
        const data = await response.json();

        placeMarkers.clearLayers();

        let count = 0;
        data.elements.forEach(place => {
            const name = place.tags?.name || type;
            const placeLat = place.lat || place.center?.lat;
            const placeLon = place.lon || place.center?.lon;
            if (placeLat && placeLon) {
                const distance = getDistance(userLat, userLon, placeLat, placeLon);
                L.marker([placeLat, placeLon])
                    .addTo(placeMarkers)
                    .bindPopup(`${name}<br>📍 ${distance} km away`);
                count++;
            }
        });

        const label = type.charAt(0).toUpperCase() + type.slice(1);
        setStatus(`Found ${count} ${label}${count !== 1 ? 's' : ''} nearby`, 'success');
    } catch (error) {
        console.error('Error loading places:', error);
        setStatus('Failed to load places. Try again.', 'error');
    }
}

// ===== Geolocation =====
function locateUser() {
    if (!navigator.geolocation) {
        alert('Geolocation is not supported by this browser.');
        return;
    }

    setStatus('Getting your location...', 'loading');

    navigator.geolocation.getCurrentPosition(position => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        userLat = lat;
        userLon = lng;

        map.setView([lat, lng], 14);
        L.marker([lat, lng]).addTo(map)
            .bindPopup('You are here!')
            .openPopup();

        loadPlaces(lat, lng);
    }, error => {
        console.error('Error getting location:', error);
        setStatus('Location access denied.', 'error');
        alert('Unable to retrieve your location. Please allow location access and try again.');
    });
}

// ===== Autocomplete Search =====
async function searchLocation(query) {
    if (!query || query.length < 2) {
        suggestions.classList.remove('active');
        return;
    }

    try {
        const response = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=5`);
        const data = await response.json();

        if (!data.features || data.features.length === 0) {
            suggestions.classList.remove('active');
            return;
        }

        suggestions.innerHTML = '';
        data.features.forEach(feature => {
            const props = feature.properties;
            const name = props.name || 'Unknown';
            const city = props.city || props.state || props.country || '';
            // Photon returns [lon, lat]
            const lon = feature.geometry.coordinates[0];
            const lat = feature.geometry.coordinates[1];

            const item = document.createElement('div');
            item.className = 'suggestion-item';
            item.innerHTML = `<div class="suggestion-name">${name}</div>
                              <div class="suggestion-detail">${city}</div>`;

            item.addEventListener('click', () => {
                userLat = lat;
                userLon = lon;
                searchInput.value = name + (city ? ', ' + city : '');
                suggestions.classList.remove('active');

                map.setView([lat, lon], 14);
                L.marker([lat, lon]).addTo(map)
                    .bindPopup(`\ud83d\udccd ${name}`)
                    .openPopup();

                loadPlaces(lat, lon);
            });

            suggestions.appendChild(item);
        });

        suggestions.classList.add('active');
    } catch (error) {
        console.error('Autocomplete error:', error);
    }
}

// Debounced input listener
searchInput.addEventListener('input', () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        searchLocation(searchInput.value.trim());
    }, 300);
});

// Close suggestions when clicking outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-box')) {
        suggestions.classList.remove('active');
    }
});

// ===== Dropdown Change =====
typeSelect.addEventListener('change', () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(position => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            userLat = lat;
            userLon = lng;
            loadPlaces(lat, lng);
        }, error => {
            console.error('Error getting location:', error);
            alert('Unable to retrieve your location. Please allow location access and try again.');
        });
    } else {
        alert('Geolocation is not supported by this browser.');
    }
});

// ===== Init =====
locateUser();
