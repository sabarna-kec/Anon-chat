import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../App.css'; // Reusing styles

const Setup = () => {
    const { register, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isAuthenticated) {
            navigate('/');
        }
        generateSuggestion();
    }, [isAuthenticated, navigate]);

    const generateSuggestion = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/auth/suggest');
            setUsername(res.data.username);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await register(username);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.error || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="app-container">
            <div className="chat-window" style={{ height: 'auto', padding: '40px', textAlign: 'center' }}>
                <h1 style={{ marginBottom: '20px' }}>Welcome to Anonymous Chat</h1>
                <p style={{ marginBottom: '30px', color: '#94a3b8' }}>
                    Choose a unique username to continue. This is how you will be identified in all communities.
                </p>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    <div style={{ position: 'relative' }}>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="input-area"
                            style={{ width: '100%', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', color: 'white', padding: '15px', border: '1px solid rgba(130, 195, 236, 0.3)' }}
                        />
                        <button
                            type="button"
                            onClick={generateSuggestion}
                            style={{
                                position: 'absolute',
                                right: '10px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                background: 'transparent',
                                border: 'none',
                                color: '#82C3EC',
                                cursor: 'pointer',
                                fontSize: '0.8rem'
                            }}
                        >
                            Regenerate
                        </button>
                    </div>

                    {error && <p style={{ color: '#ef4444' }}>{error}</p>}

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            padding: '15px',
                            borderRadius: '12px',
                            border: 'none',
                            background: '#4B56D2',
                            color: 'white',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            marginTop: '10px'
                        }}
                    >
                        {loading ? 'Setting up...' : 'Get Started'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Setup;
