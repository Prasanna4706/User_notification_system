import { useState, useEffect } from 'react';
import { useNotifications } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { FiSend, FiUsers } from 'react-icons/fi';

const AdminPanel = () => {
  const { sendNotification } = useNotifications();
  const { user, getAllUsers } = useAuth();
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    userId: '',
    title: '',
    message: '',
    type: 'info',
    roleTarget: 'all',
    scheduledAt: '',
  });

  useEffect(() => {
    if (user?.role === 'admin') {
      setUsers(getAllUsers());
    }
  }, [user]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = { ...form };
    if (!payload.userId) delete payload.userId;
    if (!payload.scheduledAt) delete payload.scheduledAt;
    sendNotification(payload);
    setForm({
      userId: '',
      title: '',
      message: '',
      type: 'info',
      roleTarget: 'all',
      scheduledAt: '',
    });
  };

  return (
    <div className="admin-panel">
      <h2>
        <FiSend /> Send Notification
      </h2>
      <p className="admin-subtitle">
        <FiUsers /> Broadcast or target notifications to users
      </p>

      <form onSubmit={handleSubmit} className="admin-form">
        <div className="form-row">
          <div className="form-group">
            <label>Target Audience</label>
            <select
              name="roleTarget"
              value={form.roleTarget}
              onChange={handleChange}
            >
              <option value="all">All Users</option>
              <option value="user">Users Only</option>
              <option value="admin">Admins Only</option>
            </select>
          </div>
          <div className="form-group">
            <label>Specific User (optional)</label>
            <select name="userId" value={form.userId} onChange={handleChange}>
              <option value="">-- Broadcast to target --</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.email}) - {u.role}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Title</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Notification title"
              required
            />
          </div>
          <div className="form-group">
            <label>Type</label>
            <select name="type" value={form.type} onChange={handleChange}>
              <option value="info">Info</option>
              <option value="success">Success</option>
              <option value="warning">Warning</option>
              <option value="error">Error</option>
              <option value="alert">Alert</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>Message</label>
          <textarea
            name="message"
            value={form.message}
            onChange={handleChange}
            placeholder="Notification message"
            rows={3}
            required
          />
        </div>

        <div className="form-group">
          <label>Schedule (optional)</label>
          <input
            type="datetime-local"
            name="scheduledAt"
            value={form.scheduledAt}
            onChange={handleChange}
          />
        </div>

        <button type="submit" className="btn-primary">
          <FiSend /> Send Notification
        </button>
      </form>
    </div>
  );
};

export default AdminPanel;
