import { createContext, useState, useEffect } from "react";
import { loginUser } from "../services/userService";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    // Load user from localStorage on first load
    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem('user');
        return saved ? JSON.parse(saved) : null;
    });

    const [refreshCounter, setRefreshCounter] = useState(0);

    // Save user to localStorage whenever it changes
    useEffect(() => {
        if (user) {
            localStorage.setItem('user', JSON.stringify(user));
        } else {
            localStorage.removeItem('user');
        }
    }, [user]);

    // Log user in
    const login = async (email, password, role) => {
        try {
            const response = await loginUser(email, password, role);
            setUser(response.data);
            return { status: 'success', data: response.data };
        } catch (error) {
            return { status: 'error', message: 'Login Failed' };
        }
    };

    // Log user out
    const logout = () => {
        setUser(null);
    };

    // Trigger refresh for all components listening to refreshCounter
    const triggerRefresh = () => {
        setRefreshCounter(prev => prev + 1);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, refreshCounter, triggerRefresh }}>
            {children}
        </AuthContext.Provider>
    );
};