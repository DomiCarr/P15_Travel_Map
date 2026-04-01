// Login.js - Simple login form to get a JWT token from Strapi

import React, { useState } from 'react';

/**
 * Login component
 * Handles user authentication by sending credentials to Strapi's /api/auth/local
 */
const Login = ({ onLoginSuccess }) => {
    const [identifier, setIdentifier] = useState(''); // Can be email or username
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            // Strapi default auth endpoint
            const response = await fetch('http://localhost:1337/api/auth/local', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ identifier, password }),
            });

            const data = await response.json();

            if (data.jwt) {
                // If success, we pass the token up to App.js
                onLoginSuccess(data.jwt);
            } else {
                setError('Invalid email or password.');
            }
        } catch (err) {
            setError('Server error. Please check if Strapi is running.');
        }
    };

    return (
        <div className="login-container">
            <form onSubmit={handleSubmit} className="login-form">
                <h3>🔒 Restricted Access</h3>
                {error && <p className="error-msg">{error}</p>}

                <input
                    type="text"
                    placeholder="Email / Username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    required
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                <button type="submit">Connect</button>
            </form>
        </div>
    );
};

export default Login;