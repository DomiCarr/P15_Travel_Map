import React, { useState, useEffect } from 'react';
import MapView from './components/MapView';
import TripList from './components/TripList';
import TripDetail from './components/TripDetail';
import TripForm from './components/TripForm';
import NewTripForm from './components/NewTripForm';
import Login from './components/Login';
import './App.css';

function App() {
  const [trips, setTrips] = useState([]);
  const [activeCoords, setActiveCoords] = useState(null);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [pendingCoords, setPendingCoords] = useState(null);
  const [editingPlace, setEditingPlace] = useState(null);
  const [focusedTrip, setFocusedTrip] = useState(null);
  const [isCreationMode, setIsCreationMode] = useState(false);
  const [showTripModal, setShowTripModal] = useState(false);
  const [token, setToken] = useState(localStorage.getItem('jwt'));
  const [showLogin, setShowLogin] = useState(false);

  const fetchTrips = () => {
    fetch('http://localhost:1337/api/trips?populate=*')
      .then((res) => res.json())
      .then((json) => {
        if (json && json.data) {
          setTrips(json.data);
          if (focusedTrip) {
            const updatedFocused = json.data.find(t => t.id === focusedTrip.id);
            if (updatedFocused) setFocusedTrip(updatedFocused);
          }
        }
      })
      .catch((err) => console.error("Error fetching trips:", err));
  };

  useEffect(() => {
    fetchTrips();
  }, []);

  const handleLoginSuccess = (jwt) => {
    setToken(jwt);
    localStorage.setItem('jwt', jwt);
    setShowLogin(false);
  };

  const handleLogout = () => {
    setToken(null);
    localStorage.removeItem('jwt');
    setIsCreationMode(false);
  };

  const handleTripSelect = (trip) => {
    if (focusedTrip && focusedTrip.id === trip.id) {
      setFocusedTrip(null);
    } else {
      setFocusedTrip(trip);
    }
  };

  const handleMapClick = (lat, lng) => {
    if (!token || !isCreationMode) return;
    setPendingCoords({ lat, lng });
    setIsCreationMode(false);
  };

  const handleCreateTrip = async (tripData) => {
    try {
      const response = await fetch('http://localhost:1337/api/trips', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ data: { ...tripData, publishedAt: new Date() } }),
      });
      if (response.ok) {
        setShowTripModal(false);
        fetchTrips();
      }
    } catch (err) {
      console.error("Error creating trip:", err);
    }
  };

  const handleSaveNewPlace = async (newPlaceData) => {
    try {
      const response = await fetch('http://localhost:1337/api/places', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ data: { ...newPlaceData, publishedAt: new Date() } }),
      });
      if (response.ok) {
        setPendingCoords(null);
        fetchTrips();
      }
    } catch (err) {
      console.error("Error saving place:", err);
    }
  };

  const handleUpdatePlace = async (updatedData) => {
    if (!editingPlace) return;

    // Strapi v5 requires documentId for PUT/DELETE routes
    const targetId = editingPlace.documentId || editingPlace.id;

    try {
      const response = await fetch(`http://localhost:1337/api/places/${targetId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ data: updatedData }),
      });
      if (response.ok) {
        setEditingPlace(null);
        fetchTrips();
      } else {
        const error = await response.json();
        console.error("Update failed:", error);
      }
    } catch (err) {
      console.error("Error updating place:", err);
    }
  };

  const handleDeletePlace = async (place) => {
    if (!window.confirm(`Are you sure you want to delete ${place.name}?`)) return;

    // Strapi v5 requires documentId for PUT/DELETE routes
    const targetId = place.documentId || place.id;

    try {
      const response = await fetch(`http://localhost:1337/api/places/${targetId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        },
      });
      if (response.ok) {
        setSelectedPlace(null);
        fetchTrips();
      } else {
        const error = await response.json();
        console.error("Delete failed:", error);
      }
    } catch (err) {
      console.error("Error deleting place:", err);
    }
  };

  const displayedPlaces = focusedTrip
    ? (focusedTrip.places || [])
    : trips.flatMap(t => t.places || []);

  return (
    <div className="App">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 20px' }}>
        <h1 onClick={() => setFocusedTrip(null)} style={{ cursor: 'pointer' }}>🌍 Travel Map</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          {token && (
            <>
              <button onClick={() => setShowTripModal(true)} className="admin-btn" style={{ backgroundColor: '#2980b9', color: 'white' }}>
                🌍 Add Trip
              </button>
              <button onClick={() => setIsCreationMode(!isCreationMode)} style={{ backgroundColor: isCreationMode ? '#e67e22' : '#27ae60', color: 'white' }} className="admin-btn">
                {isCreationMode ? '❌ Cancel' : '📍 Add Place'}
              </button>
            </>
          )}
          {token ? (
            <button onClick={handleLogout} className="admin-btn logout">🔓 Logout</button>
          ) : (
            <button onClick={() => setShowLogin(!showLogin)} className="admin-btn">🔒 Login</button>
          )}
        </div>
      </header>

      {showLogin && !token && <Login onLoginSuccess={handleLoginSuccess} />}

      <div className="main-content">
        <aside className="sidebar">
          <TripList
            trips={trips}
            focusedTripId={focusedTrip?.id}
            onTripClick={handleTripSelect}
            onPlaceClick={(place) => place.lat && setActiveCoords([place.lat, place.lng])}
          />
        </aside>
        <main className="map-area">
          <MapView
            trips={displayedPlaces}
            activeCoords={activeCoords}
            onMarkerClick={setSelectedPlace}
            isAdmin={!!token}
            isCreationMode={isCreationMode}
            onMapClick={handleMapClick}
            isTripFocused={!!focusedTrip}
          />
        </main>
      </div>

      {selectedPlace && (
        <TripDetail
          trip={selectedPlace}
          onClose={() => setSelectedPlace(null)}
          isAdmin={!!token}
          onDelete={handleDeletePlace}
          onUpdate={(place) => {
            setEditingPlace(place);
            setSelectedPlace(null);
          }}
        />
      )}

      {pendingCoords && (
        <TripForm
          coords={pendingCoords}
          trips={trips}
          onSubmit={handleSaveNewPlace}
          onClose={() => setPendingCoords(null)}
        />
      )}

      {editingPlace && (
        <TripForm
          place={editingPlace}
          trips={trips}
          onSubmit={handleUpdatePlace}
          onClose={() => setEditingPlace(null)}
        />
      )}

      {showTripModal && (
        <NewTripForm
          onSubmit={handleCreateTrip}
          onClose={() => setShowTripModal(false)}
        />
      )}
    </div>
  );
}

export default App;