import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

/**
 * Function to create a custom marker
 * @param {number} order - The step number
 * @param {number} rating - The rating for color
 * @param {boolean} showNumber - Whether to display the number or just a dot
 */
const createCustomIcon = (order, rating, showNumber) => {
    let bgColor = '#7f8c8d'; // Default Gray
    if (rating === 2) bgColor = '#e67e22'; // Orange
    if (rating === 3) bgColor = '#2980b9'; // Blue
    if (rating >= 4) bgColor = '#27ae60';  // Green

    // If showNumber is false (Global View), we make the marker smaller and empty
    const size = showNumber ? 30 : 16;
    const fontSize = showNumber ? '14px' : '0px';
    const content = showNumber ? (order || '?') : '';

    return L.divIcon({
        className: 'custom-marker',
        html: `
            <div style="
                background-color: ${bgColor};
                width: ${size}px;
                height: ${size}px;
                border-radius: 50%;
                border: 2px solid white;
                color: white;
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: bold;
                font-size: ${fontSize};
                box-shadow: 0 2px 5px rgba(0,0,0,0.3);
                transition: all 0.3s ease;
            ">
                ${content}
            </div>
        `,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
        popupAnchor: [0, -(size / 2)]
    });
};

function CursorMode({ isCreationMode }) {
    const map = useMap();
    useEffect(() => {
        const container = map.getContainer();
        if (isCreationMode) container.classList.add('cursor-placement');
        else container.classList.remove('cursor-placement');
    }, [isCreationMode, map]);
    return null;
}

function MapEvents({ onMapClick, isAdmin, isCreationMode }) {
    useMapEvents({
        click(e) {
            if (isAdmin && isCreationMode) onMapClick(e.latlng.lat, e.latlng.lng);
        },
    });
    return null;
}

function ChangeView({ center }) {
    const map = useMap();
    useEffect(() => {
        if (center) map.flyTo(center, 10, { duration: 1.5 });
    }, [center, map]);
    return null;
}

const MapView = ({ trips, activeCoords, onMarkerClick, onMapClick, isAdmin, isCreationMode, isTripFocused }) => {

    // Always sort to ensure the polyline logic is correct
    const sortedPlaces = [...trips].sort((a, b) => (a.order || 0) - (b.order || 0));
    const polylinePositions = sortedPlaces.map(place => [place.lat, place.lng]);

    const renderStars = (rating) => {
        return [...Array(4)].map((_, i) => (
            <span key={i} style={{ color: i < rating ? '#f1c40f' : '#bdc3c7', fontSize: '1rem' }}>★</span>
        ));
    };

    return (
        <div className="map-container" style={{ height: '100%', width: '100%' }}>
            <MapContainer center={[20, 0]} zoom={2} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                    attribution='&copy; CARTO'
                />

                <ChangeView center={activeCoords} />
                <CursorMode isCreationMode={isCreationMode} />
                <MapEvents onMapClick={onMapClick} isAdmin={isAdmin} isCreationMode={isCreationMode} />

                {/* Polyline active only when a trip is focused */}
                {isTripFocused && polylinePositions.length > 1 && (
                    <Polyline
                        positions={polylinePositions}
                        pathOptions={{ color: '#3498db', weight: 3, opacity: 0.6, dashArray: '10, 10' }}
                    />
                )}

                {sortedPlaces.map((place) => (
                    <Marker
                        key={place.id}
                        position={[place.lat, place.lng]}
                        // Pass isTripFocused to the icon generator
                        icon={createCustomIcon(place.order, place.rating, isTripFocused)}
                        eventHandlers={{
                            mouseover: (e) => e.target.openPopup(),
                            click: () => onMarkerClick(place)
                        }}
                    >
                        <Popup>
                            <div className="popup-content" style={{ width: '160px' }}>
                                {place.photo_url && (
                                    <img
                                        src={place.photo_url}
                                        alt={place.name}
                                        style={{ width: '100%', height: '80px', objectFit: 'cover', borderRadius: '4px', marginBottom: '5px' }}
                                    />
                                )}
                                <h3 style={{ margin: '0 0 3px 0', fontSize: '0.9rem' }}>{place.name}</h3>
                                <div style={{ marginBottom: '3px' }}>{renderStars(place.rating)}</div>
                                <p style={{ fontSize: '0.7rem', color: '#7f8c8d', margin: 0 }}>
                                    Step #{place.order}
                                </p>
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
};

export default MapView;