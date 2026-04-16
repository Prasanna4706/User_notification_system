import { useNotifications } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import NotificationItem from '../components/NotificationItem';
import { FiCheckCircle, FiRefreshCw, FiBell } from 'react-icons/fi';

const Dashboard = () => {
  const { notifications, unreadCount, markAllRead, fetchNotifications } =
    useNotifications();
  const { user } = useAuth();

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h2>
            <FiBell /> Notifications
          </h2>
          <p>
            Welcome, <strong>{user?.name}</strong>! You have{' '}
            <strong>{unreadCount}</strong> unread notification
            {unreadCount !== 1 ? 's' : ''}.
          </p>
        </div>
        <div className="dashboard-actions">
          <button onClick={fetchNotifications} className="btn-secondary">
            <FiRefreshCw /> Refresh
          </button>
          {unreadCount > 0 && (
            <button onClick={markAllRead} className="btn-secondary">
              <FiCheckCircle /> Mark All Read
            </button>
          )}
        </div>
      </div>

      <div className="notification-list">
        {notifications.length === 0 ? (
          <div className="empty-state">
            <FiBell size={48} />
            <h3>No notifications yet</h3>
            <p>You're all caught up!</p>
          </div>
        ) : (
          notifications.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default Dashboard;
