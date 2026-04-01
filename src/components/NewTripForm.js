import React, { useState } from 'react';

/**
 * NewTripForm Component
 * Used to create a new "Journey" (Trip) in Strapi.
 */
const NewTripForm = ({ onSubmit, onClose }) => {
    // --- STATE MANAGEMENT ---
    // We use useState to track what the user types in each input field
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [coverImageUrl, setCoverImageUrl] = useState('');

    // Default date is set to today (YYYY-MM-DD format)
    const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);

    /**
     * Handles the form submission
     * @param {Event} e - The form submit event
     */
    const handleSubmit = (e) => {
        // Prevent the browser from reloading the page
        e.preventDefault();

        // Send the local state data back to the parent component (App.js)
        onSubmit({
            title,
            description,
            cover_image_url: coverImageUrl,
            start_date: startDate
        });
    };

    return (
        /* Modal Overlay: Dark background that closes the modal when clicked */
        <div className="modal-overlay" onClick={onClose}>

            {/* Modal Content: The actual white box.
                e.stopPropagation() prevents the overlay's onClick from triggering
                when clicking inside the form. */}
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>

                {/* Close 'X' button */}
                <button className="close-button" onClick={onClose}>&times;</button>

                <form onSubmit={handleSubmit} className="trip-form">
                    <h2>🌍 Create New Journey</h2>

                    {/* TRIP TITLE */}
                    <label>Trip Title</label>
                    <input
                        type="text"
                        value={title}
                        // Update the 'title' state whenever the user types
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="ex: Summer in Japan"
                        required
                    />

                    {/* DESCRIPTION */}
                    <label>Description</label>
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="What is this trip about?"
                        rows="3"
                    />

                    {/* COVER IMAGE */}
                    <label>Cover Image URL</label>
                    <input
                        type="url"
                        value={coverImageUrl}
                        onChange={(e) => setCoverImageUrl(e.target.value)}
                        placeholder="https://images.unsplash.com/..."
                    />

                    {/* START DATE */}
                    <label>Start Date</label>
                    <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        required
                    />

                    {/* SUBMIT BUTTON */}
                    <button type="submit" className="save-btn" style={{ backgroundColor: '#2980b9', marginTop: '10px' }}>
                        Create Trip
                    </button>
                </form>
            </div>
        </div>
    );
};

export default NewTripForm;