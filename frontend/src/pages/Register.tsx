import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaHeart } from 'react-icons/fa';

const Register = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  // Real-time validation for email
  const validateEmail = (emailValue: string): string => {
    if (!emailValue.trim()) {
      return 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
      return 'Please enter a valid email address';
    }
    return '';
  };

  // Real-time validation for password
  const validatePassword = (passwordValue: string): string => {
    if (!passwordValue) {
      return 'Password is required';
    } else if (passwordValue.length < 6) {
      return 'Password must be at least 6 characters';
    }
    return '';
  };

  // Real-time validation for confirm password
  const validateConfirmPassword = (confirmPasswordValue: string): string => {
    if (!confirmPasswordValue) {
      return 'Please confirm your password';
    } else if (password !== confirmPasswordValue) {
      return 'Passwords do not match';
    }
    return '';
  };

  // Validate entire form
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    const emailError = validateEmail(email);
    if (emailError) newErrors.email = emailError;

    const passwordError = validatePassword(password);
    if (passwordError) newErrors.password = passwordError;

    const confirmPasswordError = validateConfirmPassword(confirmPassword);
    if (confirmPasswordError) newErrors.confirmPassword = confirmPasswordError;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      // Register user without profile data
      await register(email, password);
      navigate('/login', { state: { message: 'Registration successful! Please login.' } });
    } catch (err: any) {
      const errorMessage = err.message || err.response?.data?.error || 'Registration failed. Please try again.';
      
      // Check if email already exists (backend returns "User already exists with this email")
      if (errorMessage.toLowerCase().includes('already exists') || 
          errorMessage.toLowerCase().includes('user already exists')) {
        alert('Email already exists. Please login.');
        navigate('/login');
      } else {
        setErrors({ submit: errorMessage });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      <div className="card shadow-lg" style={{ width: '100%', maxWidth: '400px' }}>
        <div className="card-body p-5">
          <div className="text-center mb-4">
            <FaHeart className="text-primary mb-3" style={{ fontSize: '3rem' }} />
            <h2 className="mb-1">HealthPlus</h2>
            <p className="text-muted">Create your account</p>
          </div>

          {errors.submit && (
            <div className="alert alert-danger" role="alert">
              {errors.submit}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="email" className="form-label">
                Email address
              </label>
              <input
                type="text"
                className={`form-control ${errors.email ? 'is-invalid' : email && !errors.email ? 'is-valid' : ''}`}
                id="email"
                value={email}
                onChange={(e) => {
                  const value = e.target.value;
                  setEmail(value);
                  // Real-time validation
                  if (value || errors.email) {
                    const error = validateEmail(value);
                    setErrors({ ...errors, email: error });
                  }
                }}
                onBlur={(e) => {
                  // Validate on blur
                  const error = validateEmail(e.target.value);
                  setErrors({ ...errors, email: error });
                }}
                placeholder="Enter your email"
              />
              {errors.email ? (
                <div className="invalid-feedback">{errors.email}</div>
              ) : email && !errors.email ? (
                <div className="valid-feedback">Looks good!</div>
              ) : null}
            </div>

            <div className="mb-3">
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <input
                type="password"
                className={`form-control ${errors.password ? 'is-invalid' : password && !errors.password ? 'is-valid' : ''}`}
                id="password"
                value={password}
                onChange={(e) => {
                  const value = e.target.value;
                  setPassword(value);
                  // Real-time validation
                  if (value || errors.password) {
                    const error = validatePassword(value);
                    setErrors({ ...errors, password: error });
                    // Re-validate confirm password if it's already filled
                    if (confirmPassword) {
                      const confirmError = validateConfirmPassword(confirmPassword);
                      setErrors({ ...errors, password: error, confirmPassword: confirmError });
                    }
                  }
                }}
                onBlur={(e) => {
                  // Validate on blur
                  const error = validatePassword(e.target.value);
                  setErrors({ ...errors, password: error });
                }}
                placeholder="Enter your password"
              />
              {errors.password ? (
                <div className="invalid-feedback">{errors.password}</div>
              ) : password && !errors.password ? (
                <div className="valid-feedback">Looks good!</div>
              ) : (
                <small className="text-muted">Must be at least 6 characters</small>
              )}
            </div>

            <div className="mb-3">
              <label htmlFor="confirmPassword" className="form-label">
                Re-enter Password
              </label>
              <input
                type="password"
                className={`form-control ${errors.confirmPassword ? 'is-invalid' : confirmPassword && !errors.confirmPassword ? 'is-valid' : ''}`}
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => {
                  const value = e.target.value;
                  setConfirmPassword(value);
                  // Real-time validation
                  if (value || errors.confirmPassword) {
                    const error = validateConfirmPassword(value);
                    setErrors({ ...errors, confirmPassword: error });
                  }
                }}
                onBlur={(e) => {
                  // Validate on blur
                  const error = validateConfirmPassword(e.target.value);
                  setErrors({ ...errors, confirmPassword: error });
                }}
                placeholder="Re-enter your password"
              />
              {errors.confirmPassword ? (
                <div className="invalid-feedback">{errors.confirmPassword}</div>
              ) : confirmPassword && !errors.confirmPassword ? (
                <div className="valid-feedback">Passwords match!</div>
              ) : null}
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100 mb-3"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" />
                  Creating account...
                </>
              ) : (
                'Sign Up'
              )}
            </button>
          </form>

          <div className="text-center mt-3">
            <span className="text-muted">Already have an account? </span>
            <Link to="/login" className="text-decoration-none">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;

