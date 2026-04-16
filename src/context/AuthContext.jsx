import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

// Helper to get all registered users from localStorage
const getUsers = () => JSON.parse(localStorage.getItem('users') || '[]');
const saveUsers = (users) => localStorage.setItem('users', JSON.stringify(users));

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('currentUser');
    if (stored) setUser(JSON.parse(stored));
    setLoading(false);
  }, []);

  const login = (email, password) => {
    const users = getUsers();
    const found = users.find((u) => u.email === email && u.password === password);
    if (!found) throw new Error('Invalid email or password');
    const userData = { id: found.id, name: found.name, email: found.email, role: found.role };
    localStorage.setItem('currentUser', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const register = (name, email, password, role) => {
    const users = getUsers();
    if (users.find((u) => u.email === email)) throw new Error('User already exists');
    const newUser = { id: Date.now().toString(36) + Math.random().toString(36).substring(2), name, email, password, role: role || 'user' };
    saveUsers([...users, newUser]);
    const userData = { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role };
    localStorage.setItem('currentUser', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('currentUser');
    setUser(null);
  };

  const getAllUsers = () => {
    return getUsers().map(({ id, name, email, role }) => ({ id, name, email, role }));
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading, getAllUsers }}>
      {children}
    </AuthContext.Provider>
  );
};
