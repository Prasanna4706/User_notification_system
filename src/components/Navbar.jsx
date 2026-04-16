import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { FiBell, FiLogOut, FiUser, FiSend } from 'react-icons/fi';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/dashboard">
          <FiBell size={22} /> NotifyHub
        </Link>
      </div>
      <div className="navbar-links">
        <Link to="/dashboard" className="nav-link">
          <FiBell />
          Notifications
          {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
        </Link>
        {user.role === 'admin' && (
          <Link to="/admin" className="nav-link">
            <FiSend /> Send
          </Link>
        )}
        <span className="nav-user">
          <FiUser /> {user.name} ({user.role})
        </span>
        <button onClick={handleLogout} className="btn-logout">
          <FiLogOut /> Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
