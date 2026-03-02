// ===== Map Setup =====
const map = L.map('map').setView([0, 0], 2);

let userLat = null;
let userLon = null;
const placeMarkers = L.layerGroup().addTo(map);

// Add OpenStreetMap tiles
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19
}).addTo(map);

// ===== DOM References =====
const typeSelect = document.getElementById('type');
const statusBar = document.getElementById('status-bar');
const statusText = document.getElementById('status-text');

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
                L.marker([placeLat, placeLon])
                    .addTo(placeMarkers)
                    .bindPopup(name);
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
