import { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FaUser,
  FaHeartbeat,
  FaHeart,
  FaLightbulb,
  FaComments,
  FaBook,
  FaTh,
  FaSignOutAlt,
} from 'react-icons/fa';

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/', icon: FaTh, label: 'Dashboard' },
    { path: '/profile', icon: FaUser, label: 'Profile' },
    { path: '/fitness', icon: FaHeartbeat, label: 'Fitness' },
    { path: '/vitals', icon: FaHeart, label: 'Vitals' },
    { path: '/recommendations', icon: FaLightbulb, label: 'Recommendations' },
    { path: '/providers', icon: FaComments, label: 'Providers' },
    { path: '/resources', icon: FaBook, label: 'Resources' },
  ];

  return (
    <div className="d-flex" style={{ minHeight: '100vh' }}>
      {/* Sidebar */}
      <div
        className="bg-light"
        style={{
          width: '250px',
          minHeight: '100vh',
          borderRight: '1px solid #dee2e6',
          padding: '20px',
        }}
      >
        <div className="mb-4">
          <h4 className="text-primary mb-0">
            <FaHeart className="me-2" />
            HealthPlus
          </h4>
        </div>
        <nav className="nav flex-column">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-link d-flex align-items-center mb-2 rounded ${
                  isActive ? 'bg-primary text-white' : 'text-dark'
                }`}
                style={{
                  padding: '12px 16px',
                  textDecoration: 'none',
                  transition: 'all 0.2s',
                }}
              >
                <Icon className="me-2" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto pt-4">
          <button
            className="btn btn-outline-danger w-100"
            onClick={handleLogout}
          >
            <FaSignOutAlt className="me-2" />
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-grow-1 d-flex flex-column">
        {/* Page Content */}
        <main style={{ padding: '24px', flex: 1, overflowY: 'auto' }}>
          {children}
        </main>

        {/* Footer */}
        <footer
          className="bg-white border-top"
          style={{ padding: '16px 24px' }}
        >
          <div className="d-flex justify-content-between align-items-center">
            <small className="text-muted">
              Made with <span className="text-primary">❤</span> HealthPlus
            </small>
            <div className="d-flex gap-3">
              <a href="#" className="text-muted text-decoration-none small">
                Privacy Policy
              </a>
              <a href="#" className="text-muted text-decoration-none small">
                Terms of Service
              </a>
              <a href="#" className="text-muted text-decoration-none small">
                Support
              </a>
            </div>
            <small className="text-muted">
              © 2025 HealthPlus. All rights reserved.
            </small>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Layout;

