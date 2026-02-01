import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
    const { user } = useAuth();
    const socket = useRef(null);
    const [online, setOnline] = useState(false);
    const [events, setEvents] = useState([]);

    useEffect(() => {
        if (!user) return;

        // Connect to WebSocket
        const ws = new WebSocket('ws://localhost:5000');
        socket.current = ws;

        ws.onopen = () => {
            console.log('WS Connected');
            setOnline(true);
        };

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            console.log('WS Event:', data);

            // We can push to an event bus or use state for specific notifications
            setEvents(prev => [...prev, { ...data, timestamp: Date.now() }]);
        };

        ws.onclose = () => {
            console.log('WS Disconnected');
            setOnline(false);
        };

        return () => {
            if (socket.current) socket.current.close();
        };
    }, [user]);

    const send = (type, payload) => {
        if (socket.current?.readyState === WebSocket.OPEN) {
            socket.current.send(JSON.stringify({ type, ...payload, userId: user?._id }));
        }
    };

    return (
        <SocketContext.Provider value={{ socket: socket.current, online, events, send }}>
            {children}
        </SocketContext.Provider>
    );
};
