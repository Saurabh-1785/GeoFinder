# GeoFinder — WebGIS Location Intelligence System

> A full-stack WebGIS platform that detects user location, performs real-time spatial queries, and visualizes nearby resources dynamically on an interactive map.

![Tech Stack](https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet.js-199900?style=flat&logo=leaflet&logoColor=white)
![OpenStreetMap](https://img.shields.io/badge/OpenStreetMap-7EBC6F?style=flat&logo=openstreetmap&logoColor=white)
---

## Overview

GeoFinder is a WebGIS application built on a scalable architecture that integrates geolocation, geocoding, and spatial filtering to identify and visualize nearby points of interest. It leverages the OpenStreetMap ecosystem, specifically the **Overpass API** for spatial queries and the **Photon API** for live location autocomplete to deliver a real-time, map-based resource discovery experience.

Designed as a scalable WebGIS architecture supporting spatial queries and geocoding workflows.

---

## Features

-  **Real-time Geolocation** — Detects user's current position via Browser Geolocation API
-  **Live Location Search** — Uber-style autocomplete powered by Photon geocoding API
-  **Multi-category Resource Discovery** — Hospitals, Clinics, Restaurants
-  **Haversine Distance Calculation** — Shows accurate distance from user to each place
-  **Marker Clustering** — Groups nearby markers dynamically on zoom using Leaflet.MarkerCluster
-  **Interactive Map** — Powered by Leaflet.js with OpenStreetMap tiles
-  **Express Backend** — Acts as middleware between frontend and Overpass API (handles CORS)
-  **Result Count Display** — Shows number of places found per category

---

##  System Architecture

```
Browser (Leaflet.js Frontend)
        ↓  /api/places?lat=&lon=&type=
Node.js + Express Backend
        ↓  POST
OpenStreetMap Overpass API
        ↓  JSON
Return nearby places → plot on map

Browser (Search Input)
        ↓  live typing
Photon Geocoding API (komoot)
        ↓  suggestions
Autocomplete dropdown → map.setView()
```

---

##  Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML, CSS, JavaScript |
| Map Rendering | Leaflet.js |
| Marker Clustering | Leaflet.MarkerCluster |
| Backend | Node.js + Express |
| HTTP Client | Axios |
| Spatial Data | OpenStreetMap Overpass API |
| Geocoding | Photon API (Komoot) |
| Location | Browser Geolocation API |

---

##  Project Structure

```
GeoFinder/
├── public/
|   └── app.js
│   └── index.html
|   └── style.css       
├── server.js            # Express backend + Overpass API integration
├── package.json
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js (v14 or above)
- npm

### Installation

```bash
# Clone the repository
git clone https://github.com/Saurabh-1785/GeoFinder.git

# Navigate into the project
cd GeoFinder

# Install dependencies
npm install
```

### Run the App

```bash
node server.js
```

Open your browser and go to:
```
http://localhost:3000
```

Allow location access when prompted → map loads at your position → select a category → explore nearby places.

---

## API Reference

### `GET /api/places`

Fetches nearby places from OpenStreetMap Overpass API.

| Parameter | Type | Description |
|-----------|------|-------------|
| `lat` | number | Latitude of search center |
| `lon` | number | Longitude of search center |
| `type` | string | OSM amenity type (e.g. `hospital`, `restaurant`) |

**Example:**
```
GET /api/places?lat=28.6139&lon=77.2090&type=hospital
```

**Response:** Raw Overpass API JSON with `elements` array containing matched nodes/ways/relations.

---

## Key Implementation Details

### Spatial Query (Overpass QL)
```
[out:json];
nwr["amenity"="hospital"](around:10000, LAT, LON);
out center;
```
- `nwr` = nodes + ways + relations (catches all OSM feature types)
- `around:10000` = 10km search radius
- `out center` = returns centroid for polygon features

### Haversine Distance Formula
Calculates great-circle distance between two coordinates on Earth's surface — used to display accurate km distance from user to each result.

### Photon Autocomplete
Live suggestions fetched from `https://photon.komoot.io/api/?q=QUERY&limit=5` on every keystroke with debounced input handling.


## Screenshots

![Screenshot 1](screenshots/1.png)

![Screenshot 2](screenshots/2.png)

---

##  Future Improvements

- [ ] Route navigation from user to selected place
- [ ] Adjustable search radius slider
- [ ] Color-coded markers by category
- [ ] Deploy on Railway / Render for live URL
- [ ] Save favorite locations


## Author

Built by **Saurabh**  
B.Tech CSE — NIT Hamirpur  
[GitHub](https://github.com/Saurabh-1785) • [LinkedIn](https://www.linkedin.com/in/saurabh-chauhan-a96413323/)
