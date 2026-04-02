import React, { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

/**
 * Icon Factory: Returns the SVG path for each rating level
 */
const getSmileySVG = (rating, color, size) => {
    const paths = {
        // Note 0: Very Sad (Frown) - Centered mouth
        0: `<circle cx="12" cy="12" r="10"/><path d="M16 16s-1.5-2-4-2-4 2-4 2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>`,
        // Note 1: Sad (Annoyed)
        1: `<circle cx="12" cy="12" r="10"/><path d="M8 15h8"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>`,
        // Note 2: Neutral (Meh)
        2: `<circle cx="12" cy="12" r="10"/><line x1="8" y1="15" x2="16" y2="15"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>`,
        // Note 3: Happy (Smile)
        3: `<circle cx="12" cy="12" r="10"/><path d="M8 13s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>`,
        // Note 4: Very Happy (Laugh) - FIXED: Centered mouth and symmetric eyes
        4: `<circle cx="12" cy="12" r="10"/><path d="M7 13s2 3 5 3 5-3 5-3"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>`
    };

    return `
        <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24"
             fill="${color}" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            ${paths[rating] || paths[2]}
        </svg>
    `;
};

/**
 * Creates a custom marker using a Smiley SVG without numbers, but with Start/End labels
 */
const createCustomIcon = (rating, isTripFocused, isFirst, isLast) => {
    let color = '#7f8c8d';
    if (rating === 0) color = '#e74c3c';
    if (rating === 1) color = '#e67e22';
    if (rating === 2) color = '#f1c40f';
    if (rating === 3) color = '#3498db';
    if (rating === 4) color = '#27ae60';

    const size = isTripFocused ? 35 : 20;
    const smileyHtml = getSmileySVG(rating, color, size);

    // Label logic for Start and End
    let label = '';
    if (isTripFocused) {
        if (isFirst) label = 'Start';
        else if (isLast) label = 'End';
    }

    const labelHtml = label ? `
        <div style="
            position: absolute;
            top: 100%;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(255, 255, 255, 0.9);
            color: #2c3e50;
            padding: 2px 6px;
            border-radius: 4px;
            font-size: 10px;
            font-weight: bold;
            text-transform: uppercase;
            box-shadow: 0 1px 3px rgba(0,0,0,0.2);
            white-space: nowrap;
            margin-top: 4px;
            border: 1px solid ${color};
        ">${label}</div>
    ` : '';

    return L.divIcon({
        className: 'custom-smiley-marker',
        html: `
            <div style="position: relative; display: flex; align-items: center; justify-content: center;">
                ${smileyHtml}
                ${labelHtml}
            </div>
        `,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
        popupAnchor: [0, -(size / 2)]
    });
};

function AutoFitTripBounds({ points, isTripFocused }) {
    const map = useMap();
    useEffect(() => {
        if (isTripFocused && points && points.length > 0) {
            const bounds = L.latLngBounds(points.map(p => [p.lat, p.lng]));
            map.fitBounds(bounds, { padding: [50, 50], maxZoom: 12, animate: true, duration: 1.5 });
        }
    }, [points, isTripFocused, map]);
    return null;
}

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

    const sortedPlaces = useMemo(() => {
        return [...trips].sort((a, b) => (a.order || 0) - (b.order || 0));
    }, [trips]);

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

                <AutoFitTripBounds points={sortedPlaces} isTripFocused={isTripFocused} />
                <ChangeView center={activeCoords} />
                <CursorMode isCreationMode={isCreationMode} />
                <MapEvents onMapClick={onMapClick} isAdmin={isAdmin} isCreationMode={isCreationMode} />

                {isTripFocused && polylinePositions.length > 1 && (
                    <Polyline
                        positions={polylinePositions}
                        pathOptions={{ color: '#3498db', weight: 3, opacity: 0.6, dashArray: '10, 10' }}
                    />
                )}

                {sortedPlaces.map((place, index) => {
                    const isFirst = index === 0;
                    const isLast = index === sortedPlaces.length - 1 && sortedPlaces.length > 1;

                    return (
                        <Marker
                            key={place.id}
                            position={[place.lat, place.lng]}
                            icon={createCustomIcon(place.rating, isTripFocused, isFirst, isLast)}
                            eventHandlers={{
                                mouseover: (e) => e.target.openPopup(),
                                mouseout: (e) => e.target.closePopup(),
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
                    );
                })}
            </MapContainer>
        </div>
    );
};

export default MapView;