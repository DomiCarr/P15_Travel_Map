import React, { useState, useEffect } from 'react';

/**
 * TripForm component
 * Handles both Creation (POST) and Update (PUT) of a place.
 */
const TripForm = ({ coords, onSubmit, onClose, trips = [], place = null }) => {
    const [selectedTripId, setSelectedTripId] = useState('');
    const [placeName, setPlaceName] = useState('');
    const [photoUrl, setPhotoUrl] = useState('');
    const [notes, setNotes] = useState('');
    const [rating, setRating] = useState(0);

    const isEditMode = !!place;

    // Pre-fill form if in edit mode
    useEffect(() => {
        if (isEditMode) {
            setPlaceName(place.name || '');
            setPhotoUrl(place.photo_url || '');
            setNotes(place.notes || '');
            setRating(place.rating || 0);
            // Trip ID is stored but not editable as per instructions
            if (place.trip) setSelectedTripId(place.trip.id);
        }
    }, [place, isEditMode]);

    const getNextOrder = () => {
        if (!selectedTripId) return 1;
        const currentTrip = trips.find(t => String(t.id) === String(selectedTripId));
        const existingPlacesCount = currentTrip?.places?.length || 0;
        return existingPlacesCount + 1;
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const data = {
            name: placeName,
            photo_url: photoUrl,
            notes,
            rating: parseInt(rating)
        };

        // Only add structural data if creating a new place
        if (!isEditMode) {
            if (!selectedTripId) {
                alert("Please select a Trip to attach this place to.");
                return;
            }
            data.lat = coords.lat;
            data.lng = coords.lng;
            data.order = getNextOrder();
            data.trip = selectedTripId;
        }

        onSubmit(data);
    };

    const renderStarSlider = () => (
        <div className="star-rating-wrapper">
            <input
                type="range" min="0" max="4" step="1"
                value={rating}
                onChange={(e) => setRating(e.target.value)}
            />
            <div className="star-display">
                {[1, 2, 3, 4].map((star) => (
                    <span key={star} style={{ color: star <= rating ? '#f1c40f' : '#bdc3c7' }}>★</span>
                ))}
            </div>
        </div>
    );

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="close-button" onClick={onClose}>&times;</button>

                <form onSubmit={handleSubmit} className="trip-form">
                    <h2>{isEditMode ? '📝 Update Step' : '📍 Add New Step'}</h2>

                    {!isEditMode && (
                        <>
                            <p style={{ fontSize: '0.8rem', color: '#7f8c8d', margin: '0 0 15px 0' }}>
                                Location: {coords?.lat?.toFixed(4)}, {coords?.lng?.toFixed(4)}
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
                        </>
                    )}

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
                        {!isEditMode && (
                            <div style={{ flex: 1, fontSize: '0.85rem', color: '#7f8c8d', textAlign: 'right' }}>
                                Next Step: <strong>#{getNextOrder()}</strong>
                            </div>
                        )}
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

                    <button type="submit" className="save-btn">
                        {isEditMode ? 'Save Changes' : 'Add to Trip'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default TripForm;