import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, UserRole, AppNotification } from '../types.js';
import { api } from '../services/api.js';

interface AuthContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  demoUsers: User[];
  loginAsRole: (role: UserRole) => Promise<void>;
  logout: () => void;
  notifications: AppNotification[];
  unreadCount: number;
  markAllRead: () => Promise<void>;
  markRead: (id: string) => Promise<void>;
  refreshNotifications: () => Promise<void>;
  toastMessage: { id: string; title: string; message: string; type: 'info' | 'success' | 'warning' } | null;
  clearToast: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [demoUsers, setDemoUsers] = useState<User[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [toastMessage, setToastMessage] = useState<{ id: string; title: string; message: string; type: 'info' | 'success' | 'warning' } | null>(null);

  // Load demo users on mount
  useEffect(() => {
    api.getUsers().then(users => {
      setDemoUsers(users);
      // Default auto-login as tenant if no user selected
      const savedUser = localStorage.getItem('proppulse_user');
      if (savedUser) {
        try {
          const parsed = JSON.parse(savedUser);
          const matchedUser = users.find(u => u.id === parsed?.id);
          setCurrentUser(matchedUser || users.find(u => u.role === 'tenant') || users[0] || null);
        } catch {
          setCurrentUser(users.find(u => u.role === 'tenant') || users[0] || null);
        }
      } else if (users.length > 0) {
        // Default to Tenant (Nilesh Aditya)
        setCurrentUser(users.find(u => u.role === 'tenant') || users[0]);
      }
    }).catch(err => console.error('Failed to load users:', err));
  }, []);

  // Save current user to local storage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('proppulse_user', JSON.stringify(currentUser));
      refreshNotifications();
    } else {
      localStorage.removeItem('proppulse_user');
      setNotifications([]);
    }
  }, [currentUser?.id]);

  // Subscribe to real-time events
  useEffect(() => {
    const unsubscribe = api.subscribeEvents((event) => {
      if (!currentUser) return;

      if (event.type === 'notification:new') {
        const notif: AppNotification = event.payload;
        if (notif.userId === currentUser.id) {
          setNotifications(prev => [notif, ...prev]);
          setToastMessage({
            id: notif.id,
            title: notif.title,
            message: notif.message,
            type: 'info'
          });
        }
      } else if (event.type === 'maintenance:created' || event.type === 'maintenance:updated') {
        // Show live toast update if relevant to current user
        const req = event.payload;
        if (currentUser.role === 'owner' || currentUser.role === 'admin' || req.tenantId === currentUser.id || req.assignedStaffId === currentUser.id) {
          setToastMessage({
            id: `maint-${Date.now()}`,
            title: `Maintenance #${req.id} ${event.type === 'maintenance:created' ? 'Created' : 'Updated'}`,
            message: `Status: ${req.status} | Priority: ${req.priority} (${req.issueTitle})`,
            type: req.priority === 'Urgent' ? 'warning' : 'info'
          });
          refreshNotifications();
        }
      } else if (event.type === 'booking:created' || event.type === 'booking:updated') {
        const book = event.payload;
        if (currentUser.role === 'owner' || currentUser.role === 'admin' || book.userId === currentUser.id) {
          setToastMessage({
            id: `book-${Date.now()}`,
            title: `Amenity Booking Update`,
            message: `${book.amenityName} reserved for ${book.bookingDate} (${book.startTime}-${book.endTime})`,
            type: 'success'
          });
          refreshNotifications();
        }
      }
    });

    return () => unsubscribe();
  }, [currentUser]);

  const refreshNotifications = async () => {
    if (!currentUser) return;
    try {
      const notifs = await api.getNotifications(currentUser.id);
      setNotifications(notifs);
    } catch (err) {
      console.error('Failed to refresh notifications', err);
    }
  };

  const loginAsRole = async (role: UserRole) => {
    try {
      const { user } = await api.login(undefined, role);
      setCurrentUser(user);
      setToastMessage({
        id: `login-${Date.now()}`,
        title: `Switched Role to ${role.toUpperCase()}`,
        message: `Now logged in as ${user.name} (${user.role.toUpperCase()})`,
        type: 'success'
      });
    } catch (err) {
      console.error('Failed to switch role', err);
    }
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const markAllRead = async () => {
    if (!currentUser) return;
    await api.markAllNotificationsRead(currentUser.id);
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const markRead = async (id: string) => {
    if (!currentUser) return;
    await api.markNotificationRead(id, currentUser.id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const clearToast = () => setToastMessage(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        demoUsers,
        loginAsRole,
        logout,
        notifications,
        unreadCount,
        markAllRead,
        markRead,
        refreshNotifications,
        toastMessage,
        clearToast,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
