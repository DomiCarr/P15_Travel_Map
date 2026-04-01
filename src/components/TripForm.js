// TripForm.js - Modal form to enter details for a new place/step

import React, { useState } from 'react';

/**
 * TripForm component
 * Provides a UI to enter place details and select a parent Trip.
 * Automatically calculates the step order based on existing places.
 * @param {Array} trips - List of available trips to link the place to.
 */
const TripForm = ({ coords, onSubmit, onClose, trips = [] }) => {
    const [selectedTripId, setSelectedTripId] = useState('');
    const [placeName, setPlaceName] = useState('');
    const [photoUrl, setPhotoUrl] = useState('');
    const [notes, setNotes] = useState('');
    const [rating, setRating] = useState(0);

    /**
     * Helper to calculate the next step number (order)
     */
    const getNextOrder = () => {
        if (!selectedTripId) return 1;
        const currentTrip = trips.find(t => String(t.id) === String(selectedTripId));
        const existingPlacesCount = currentTrip?.places?.length || 0;
        return existingPlacesCount + 1;
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!selectedTripId) {
            alert("Please select a Trip to attach this place to.");
            return;
        }

        onSubmit({
            name: placeName,
            photo_url: photoUrl,
            notes,
            rating: parseInt(rating),
            lat: coords.lat,
            lng: coords.lng,
            order: getNextOrder(), // Auto-incremented based on trip places
            trip: selectedTripId  // Strapi v5 relation
        });
    };

    const renderStarSlider = () => {
        return (
            <div className="star-rating-wrapper">
                <input
                    type="range"
                    min="0"
                    max="4"
                    step="1"
                    value={rating}
                    onChange={(e) => setRating(e.target.value)}
                />
                <div className="star-display">
                    {[1, 2, 3, 4].map((star) => (
                        <span
                            key={star}
                            style={{ color: star <= rating ? '#f1c40f' : '#bdc3c7' }}
                        >
                            ★
                        </span>
                    ))}
                </div>
            </div>
        );
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="close-button" onClick={onClose}>&times;</button>

                <form onSubmit={handleSubmit} className="trip-form">
                    <h2>📍 Add New Step</h2>

                    <p style={{ fontSize: '0.8rem', color: '#7f8c8d', margin: '0 0 15px 0' }}>
                        Location: {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
                    </p>

                    <label>Select Trip</label>
                    <select
                        value={selectedTripId}
                        onChange={(e) => setSelectedTripId(e.target.value)}
                        required
                        style={{ width: '100%', padding: '10px', marginBottom: '15px', borderRadius: '5px', border: '1px solid #ddd' }}
                    >
                        <option value="">-- Choose a Trip --</option>
                        {trips
                            .sort((a, b) => a.title.localeCompare(b.title))
                            .map(t => (
                                <option key={t.id} value={t.id}>{t.title}</option>
                            ))
                        }
                    </select>

                    <label>Place Name</label>
                    <input
                        type="text"
                        value={placeName}
                        onChange={(e) => setPlaceName(e.target.value)}
                        placeholder="e.g., Eiffel Tower"
                        required
                    />

                    <div style={{ display: 'flex', gap: '15px', alignItems: 'center', marginBottom: '15px' }}>
                        <div style={{ flex: 1 }}>
                            <label>Your Rating</label>
                            {renderStarSlider()}
                        </div>
                        <div style={{ flex: 1, fontSize: '0.85rem', color: '#7f8c8d', textAlign: 'right' }}>
                            Next Step: <strong>#{getNextOrder()}</strong>
                        </div>
                    </div>

                    <label>Photo URL</label>
                    <input
                        type="url"
                        value={photoUrl}
                        onChange={(e) => setPhotoUrl(e.target.value)}
                        placeholder="https://example.com/image.jpg"
                    />

                    <label>Notes & Memories</label>
                    <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="What happened here?"
                        rows="3"
                    />

                    <button type="submit" className="save-btn">Add to Trip</button>
                </form>
            </div>
        </div>
    );
};

export default TripForm;