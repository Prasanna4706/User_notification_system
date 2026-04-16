import { useNotifications } from '../context/NotificationContext';
import { FiTrash2, FiEye, FiEyeOff } from 'react-icons/fi';

const typeColors = {
  info: '#3498db',
  success: '#2ecc71',
  warning: '#f39c12',
  error: '#e74c3c',
  alert: '#9b59b6',
};

const NotificationItem = ({ notification }) => {
  const { toggleRead, deleteNotification } = useNotifications();

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className={`notification-item ${notification.read ? 'read' : 'unread'}`}>
      <div
        className="notification-type-bar"
        style={{ backgroundColor: typeColors[notification.type] || '#3498db' }}
      />
      <div className="notification-content">
        <div className="notification-header">
          <h4>{notification.title}</h4>
          <span className={`type-badge ${notification.type}`}>
            {notification.type}
          </span>
        </div>
        <p className="notification-message">{notification.message}</p>
        <span className="notification-date">{formatDate(notification.createdAt)}</span>
      </div>
      <div className="notification-actions">
        <button
          onClick={() => toggleRead(notification.id)}
          className="btn-icon"
          title={notification.read ? 'Mark as unread' : 'Mark as read'}
        >
          {notification.read ? <FiEyeOff /> : <FiEye />}
        </button>
        <button
          onClick={() => deleteNotification(notification.id)}
          className="btn-icon btn-delete"
          title="Delete"
        >
          <FiTrash2 />
        </button>
      </div>
    </div>
  );
};

export default NotificationItem;
