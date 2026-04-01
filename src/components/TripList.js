import React from 'react';

/**
 * TripList - Strapi v5 Accordion Version
 * Displays trips with their title and formatted date (Month Year).
 */
const TripList = ({ trips, focusedTripId, onTripClick, onPlaceClick }) => {
    if (!trips || !Array.isArray(trips)) {
        return <div className="trip-list"></div>;
    }

    /**
     * Helper to format date as "Jan 2026"
     * @param {string} dateString - YYYY-MM-DD
     */
    const formatTripDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const month = date.toLocaleString('en-US', { month: 'short' });
        const year = date.getFullYear();
        return `${month} ${year}`;
    };

    return (
        <div className="trip-list" style={{ height: '100%', overflowY: 'auto', paddingTop: '10px' }}>
            {trips.length === 0 ? (
                <p style={{ paddingLeft: '1rem' }}>No trips found.</p>
            ) : (
                trips.map((trip) => {
                    const isFocused = trip.id === focusedTripId;
                    const title = trip.title;
                    const cover = trip.cover_image_url;
                    const places = trip.places;
                    const dateLabel = formatTripDate(trip.start_date);

                    return (
                        <div key={trip.id} className="trip-group" style={{ marginBottom: '10px' }}>
                            <div
                                className="trip-card"
                                onClick={() => onTripClick(trip)}
                                style={{
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    padding: '10px',
                                    margin: '0 10px',
                                    borderRadius: '8px',
                                    border: isFocused ? '2px solid #3498db' : '1px solid #eee',
                                    backgroundColor: isFocused ? '#f0f7ff' : 'white',
                                    transition: 'all 0.2s ease'
                                }}
                            >
                                <img
                                    src={cover || 'https://via.placeholder.com/40'}
                                    alt=""
                                    style={{ width: '40px', height: '40px', borderRadius: '4px', objectFit: 'cover' }}
                                />
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                    <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: isFocused ? '700' : '400' }}>
                                        {title}
                                        {dateLabel && (
                                            <span style={{ fontSize: '0.8rem', color: '#7f8c8d', fontWeight: '400', marginLeft: '6px' }}>
                                                {dateLabel}
                                            </span>
                                        )}
                                    </h3>
                                </div>
                                <span style={{ fontSize: '0.7rem', color: '#999' }}>
                                    {isFocused ? '▼' : '▶'}
                                </span>
                            </div>

                            {isFocused && places && Array.isArray(places) && (
                                <div className="places-sublist" style={{ marginLeft: '42px', marginTop: '5px', borderLeft: '2px solid #3498db' }}>
                                    {places
                                        .sort((a, b) => (a.order || 0) - (b.order || 0))
                                        .map((place) => (
                                            <div
                                                key={place.id}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onPlaceClick(place);
                                                }}
                                                style={{
                                                    cursor: 'pointer',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '10px',
                                                    padding: '8px 12px',
                                                    fontSize: '0.85rem',
                                                    color: '#555'
                                                }}
                                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f5f5f5'}
                                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                            >
                                                <img
                                                    src={place.photo_url || 'https://via.placeholder.com/25'}
                                                    alt=""
                                                    style={{ width: '25px', height: '25px', borderRadius: '50%', objectFit: 'cover' }}
                                                />
                                                <span style={{ flex: 1 }}>{place.name}</span>
                                            </div>
                                        ))}
                                </div>
                            )}
                        </div>
                    );
                })
            )}
        </div>
    );
};

export default TripList;
