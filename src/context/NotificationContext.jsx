import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from './AuthContext';

const NotificationContext = createContext();

export const useNotifications = () => useContext(NotificationContext);

// localStorage helpers
const NOTIF_KEY = 'notifications';
const getAllNotifications = () => JSON.parse(localStorage.getItem(NOTIF_KEY) || '[]');
const saveAllNotifications = (list) => localStorage.setItem(NOTIF_KEY, JSON.stringify(list));

export const NotificationProvider = ({ children }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const intervalRef = useRef(null);

  // Load notifications for the current user
  const fetchNotifications = useCallback(() => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    const all = getAllNotifications();
    const now = new Date().toISOString();
    const mine = all
      .filter((n) => n.userId === user.id)
      .filter((n) => !n.scheduledAt || new Date(n.scheduledAt).getTime() <= Date.now())
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    setNotifications(mine);
    setUnreadCount(mine.filter((n) => !n.read).length);
  }, [user]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Poll for scheduled notifications every 5s (simulates real-time)
  useEffect(() => {
    if (user) {
      intervalRef.current = setInterval(() => {
        const all = getAllNotifications();
        const now = new Date().toISOString();
        const mine = all
          .filter((n) => n.userId === user.id)
          .filter((n) => !n.scheduledAt || new Date(n.scheduledAt).getTime() <= Date.now())
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        setNotifications((prev) => {
          // Check for newly delivered scheduled notifications
          const prevIds = new Set(prev.map((p) => p.id));
          const newOnes = mine.filter((n) => !prevIds.has(n.id));
          newOnes.forEach((n) => {
            toast.info(`${n.title}: ${n.message}`, { position: 'top-right', autoClose: 5000 });
          });
          return mine;
        });
        setUnreadCount(mine.filter((n) => !n.read).length);
      }, 5000);

      return () => clearInterval(intervalRef.current);
    }
  }, [user]);

  const toggleRead = (id) => {
    const all = getAllNotifications();
    const idx = all.findIndex((n) => n.id === id);
    if (idx === -1) return;
    all[idx].read = !all[idx].read;
    saveAllNotifications(all);
    fetchNotifications();
  };

  const deleteNotification = (id) => {
    const all = getAllNotifications().filter((n) => n.id !== id);
    saveAllNotifications(all);
    fetchNotifications();
  };

  const markAllRead = () => {
    if (!user) return;
    const all = getAllNotifications().map((n) =>
      n.userId === user.id ? { ...n, read: true } : n
    );
    saveAllNotifications(all);
    fetchNotifications();
  };

  const sendNotification = ({ userId, title, message, type, roleTarget, scheduledAt }) => {
    const all = getAllNotifications();
    // Get target user IDs from localStorage
    const users = JSON.parse(localStorage.getItem('users') || '[]');

    let targetUserIds = [];
    if (userId) {
      targetUserIds = [userId];
    } else if (roleTarget === 'all') {
      targetUserIds = users.map((u) => u.id);
    } else {
      targetUserIds = users.filter((u) => u.role === roleTarget).map((u) => u.id);
    }

    if (targetUserIds.length === 0) {
      toast.warning('No users found for this target audience.');
      return;
    }

    const newNotifications = targetUserIds.map((uid) => ({
      id: Date.now().toString(36) + Math.random().toString(36).substring(2),
      userId: uid,
      title,
      message,
      type: type || 'info',
      read: false,
      roleTarget: roleTarget || 'all',
      scheduledAt: scheduledAt || null,
      createdAt: new Date().toISOString(),
    }));

    saveAllNotifications([...all, ...newNotifications]);
    toast.success('Notification sent!');

    // If current user is in the target list & not scheduled, refresh immediately
    if (user && targetUserIds.includes(user.id) && !scheduledAt) {
      fetchNotifications();
    }
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        fetchNotifications,
        toggleRead,
        deleteNotification,
        markAllRead,
        sendNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};
