import React from 'react';

/**
 * TripDetail component (Modal)
 * Displays information about a selected place.
 */
const TripDetail = ({ trip, onClose, isAdmin, onDelete, onUpdate }) => {
    if (!trip) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="close-button" onClick={onClose}>&times;</button>

                {trip.photo_url && (
                    <img
                        src={trip.photo_url}
                        alt={trip.name}
                        className="modal-image"
                    />
                )}

                <div className="modal-body">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                        <h2>{trip.name}</h2>
                        {isAdmin && (
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <button
                                    onClick={() => onUpdate(trip)}
                                    className="update-btn"
                                    style={{ backgroundColor: '#3498db', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                                >
                                    Update
                                </button>
                                <button
                                    onClick={() => onDelete(trip)}
                                    className="delete-btn"
                                >
                                    Delete
                                </button>
                            </div>
                        )}
                    </div>

                    <p className="modal-meta">
                        <strong>📍 Step #{trip.order || '1'}</strong>
                    </p>

                    <div className="modal-rating">
                        {[1, 2, 3, 4].map((star) => (
                            <span
                                key={star}
                                style={{ color: star <= trip.rating ? '#f1c40f' : '#bdc3c7' }}
                            >
                                ★
                            </span>
                        ))}
                    </div>

                    <hr />

                    <h3>Description & Notes</h3>
                    <p className="modal-notes">
                        {trip.notes || "No additional notes provided for this journey."}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default TripDetail;