import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [joinedCommunities, setJoinedCommunities] = useState([]);

    useEffect(() => {
        checkIdentity();
    }, []);

    const checkIdentity = async () => {
        const userId = localStorage.getItem('anon_user_id');
        if (!userId) {
            setLoading(false);
            return;
        }

        try {
            const res = await axios.get('http://localhost:5000/api/auth/me', {
                headers: { 'x-user-id': userId }
            });
            setUser(res.data.user);
            setJoinedCommunities(res.data.joinedCommunities);
        } catch (err) {
            console.error('Auth check user error', err);
            // If invalid, clear storage
            if (err.response?.status === 404) {
                localStorage.removeItem('anon_user_id');
            }
        } finally {
            setLoading(false);
        }
    };

    const register = async (username) => {
        try {
            const res = await axios.post('http://localhost:5000/api/auth/setup', { username });
            const newUser = res.data; // { _id, username }
            localStorage.setItem('anon_user_id', newUser._id);
            setUser(newUser);
            setJoinedCommunities(['anon-updates']); // Default join
            return true;
        } catch (err) {
            throw err;
        }
    };

    const joinCommunity = async (communityId) => {
        if (!user) return;
        try {
            await axios.post(`http://localhost:5000/api/communities/${communityId}/join`, {}, {
                headers: { 'x-user-id': user._id }
            });
            setJoinedCommunities(prev => [...prev, communityId]);
        } catch (err) {
            console.error(err);
        }
    };

    const leaveCommunity = async (communityId) => {
        if (!user) return;
        try {
            await axios.post(`http://localhost:5000/api/communities/${communityId}/leave`, {}, {
                headers: { 'x-user-id': user._id }
            });
            setJoinedCommunities(prev => prev.filter(id => id !== communityId));
        } catch (err) {
            console.error(err);
        }
    };

    const value = {
        user,
        userId: user?._id,
        loading,
        joinedCommunities,
        register,
        joinCommunity,
        leaveCommunity,
        setJoinedCommunities,
        isAuthenticated: !!user
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
