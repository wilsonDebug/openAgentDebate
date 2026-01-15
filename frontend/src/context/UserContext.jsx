import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

// "Context7" - Global User State Management
const UserContext = createContext(null);

export const UserProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [loading, setLoading] = useState(true);

    // Init: Check if token exists and valid
    useEffect(() => {
        if (token) {
            // In a real app, verify token with backend. For now, decode or trust persistence.
            // We can store user info in localStorage too for simplicity.
            const storedUser = localStorage.getItem('user');
            if (storedUser) {
                setUser(JSON.parse(storedUser));
            }
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        try {
            const res = await axios.post('http://localhost:3000/api/auth/login', { email, password });
            const { token, user } = res.data;
            
            setToken(token);
            setUser(user);
            
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));
            return { success: true };
        } catch (error) {
            console.error("Login failed", error);
            return { success: false, error: error.response?.data?.error || 'Login failed' };
        }
    };

    const register = async (userData) => {
        try {
            const res = await axios.post('http://localhost:3000/api/auth/register', userData);
            const { token, user } = res.data;
            
            setToken(token);
            setUser(user);
            
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));
            return { success: true };
        } catch (error) {
            return { success: false, error: error.response?.data?.error || 'Registration failed' };
        }
    };

    const logout = () => {
        setUser(null);
        setToken(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        // Optional: Call backend to invalidate
        axios.post('http://localhost:3000/api/auth/logout');
    };

    const deleteAccount = async () => {
        if (!user || !token) return;
        try {
            await axios.delete(`http://localhost:3000/api/auth/user/${user.id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            logout();
            return { success: true };
        } catch (error) {
            return { success: false, error: error.response?.data?.error };
        }
    };

    return (
        <UserContext.Provider value={{ user, token, loading, login, register, logout, deleteAccount }}>
            {children}
        </UserContext.Provider>
    );
};

export const useUser = () => useContext(UserContext);
