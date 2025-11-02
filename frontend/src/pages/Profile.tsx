import { useEffect, useState } from 'react';
import { profileAPI } from '../services/api';
import { Profile as ProfileType } from '../types';
import { FaEdit, FaSave, FaTimes } from 'react-icons/fa';

const Profile = () => {
  const [profile, setProfile] = useState<ProfileType | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<ProfileType>>({});
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [newMedicalCondition, setNewMedicalCondition] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await profileAPI.get();
      setProfile(response.data);
      setFormData(response.data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (formData.name && formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (formData.age !== undefined) {
      if (formData.age < 0 || formData.age > 150) {
        newErrors.age = 'Age must be between 0 and 150';
      }
    }

    if (formData.height?.value !== undefined) {
      if (formData.height.value <= 0) {
        newErrors.height = 'Height must be a positive number';
      }
    }

    if (formData.weight?.value !== undefined) {
      if (formData.weight.value <= 0) {
        newErrors.weight = 'Weight must be a positive number';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    setSaving(true);
    try {
      await profileAPI.update(formData);
      await fetchProfile();
      setEditing(false);
      setErrors({});
      alert('Profile updated successfully!');
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || 'Failed to update profile';
      setErrors({ submit: errorMessage });
      alert(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData(profile || {});
    setEditing(false);
    setErrors({});
    setNewMedicalCondition('');
  };

  const addMedicalCondition = () => {
    const condition = newMedicalCondition.trim();
    if (condition) {
      // Check if condition already exists (case-insensitive)
      const existingConditions = formData.medicalConditions || [];
      const isDuplicate = existingConditions.some(
        c => c.toLowerCase() === condition.toLowerCase()
      );
      
      if (!isDuplicate) {
        setFormData({
          ...formData,
          medicalConditions: [...existingConditions, condition],
        });
        setNewMedicalCondition(''); // Clear input after adding
      } else {
        alert('This condition is already added');
        setNewMedicalCondition(''); // Clear input
      }
    }
  };

  const removeMedicalCondition = (index: number) => {
    const conditions = [...(formData.medicalConditions || [])];
    conditions.splice(index, 1);
    setFormData({ ...formData, medicalConditions: conditions });
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '400px' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  const profileCompletion = () => {
    let completed = 0;
    let total = 6;
    if (formData.name) completed++;
    if (formData.age) completed++;
    if (formData.gender) completed++;
    if (formData.height?.value) completed++;
    if (formData.weight?.value) completed++;
    if (formData.medicalConditions && formData.medicalConditions.length > 0) completed++;
    return Math.round((completed / total) * 100);
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>User Profile</h2>
        {!editing ? (
          <button className="btn btn-primary" onClick={() => setEditing(true)}>
            <FaEdit className="me-2" />
            Edit Profile
          </button>
        ) : (
          <div>
            <button className="btn btn-success me-2" onClick={handleSave} disabled={saving}>
              <FaSave className="me-2" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            <button className="btn btn-secondary" onClick={handleCancel}>
              <FaTimes className="me-2" />
              Cancel
            </button>
          </div>
        )}
      </div>

      {errors.submit && (
        <div className="alert alert-danger mb-4" role="alert">
          {errors.submit}
        </div>
      )}

      {/* Profile Header */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="d-flex align-items-center mb-3">
            <div
              className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-3"
              style={{ width: '80px', height: '80px', fontSize: '2rem' }}
            >
              {formData.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div>
              <h4 className="mb-0">{formData.name || 'User'}</h4>
              <p className="text-muted mb-0">{formData.email}</p>
            </div>
          </div>

          <div className="mb-3">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span>Profile Completion</span>
              <strong>{profileCompletion()}%</strong>
            </div>
            <div className="progress" style={{ height: '10px' }}>
              <div
                className="progress-bar bg-primary"
                role="progressbar"
                style={{ width: `${profileCompletion()}%` }}
              />
            </div>
            <small className="text-muted">
              {profileCompletion()}% of your profile is complete. Fill out more details to get personalized recommendations.
            </small>
          </div>
        </div>
      </div>

      {/* Personal Information */}
      <div className="card mb-4">
        <div className="card-header">
          <h5 className="mb-0">Personal Information</h5>
        </div>
        <div className="card-body">
          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label">Name</label>
              <input
                type="text"
                className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                value={formData.name || ''}
                onChange={(e) => {
                  setFormData({ ...formData, name: e.target.value });
                  if (errors.name) setErrors({ ...errors, name: '' });
                }}
                disabled={!editing}
              />
              {errors.name && <div className="invalid-feedback">{errors.name}</div>}
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-control"
                value={formData.email || ''}
                disabled
              />
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label">Age</label>
              <input
                type="number"
                className={`form-control ${errors.age ? 'is-invalid' : ''}`}
                value={formData.age || ''}
                onChange={(e) => {
                  setFormData({ ...formData, age: parseInt(e.target.value) || undefined });
                  if (errors.age) setErrors({ ...errors, age: '' });
                }}
                disabled={!editing}
                min="0"
                max="150"
              />
              {errors.age && <div className="invalid-feedback">{errors.age}</div>}
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label">Gender</label>
              <select
                className="form-select"
                value={formData.gender || ''}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value as any })}
                disabled={!editing}
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label">Height</label>
              <div className="input-group">
                <input
                  type="number"
                  className={`form-control ${errors.height ? 'is-invalid' : ''}`}
                  value={formData.height?.value || ''}
                  onChange={(e) => {
                    setFormData({
                      ...formData,
                      height: {
                        value: parseFloat(e.target.value) || 0,
                        unit: formData.height?.unit || 'cm',
                      },
                    });
                    if (errors.height) setErrors({ ...errors, height: '' });
                  }}
                  disabled={!editing}
                  min="0"
                  step="0.1"
                />
                {errors.height && <div className="invalid-feedback">{errors.height}</div>}
                <select
                  className="form-select"
                  value={formData.height?.unit || 'cm'}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      height: {
                        value: formData.height?.value || 0,
                        unit: e.target.value as 'cm' | 'ft',
                      },
                    })
                  }
                  disabled={!editing}
                >
                  <option value="cm">cm</option>
                  <option value="ft">ft</option>
                </select>
              </div>
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label">Weight</label>
              <div className="input-group">
                <input
                  type="number"
                  className={`form-control ${errors.weight ? 'is-invalid' : ''}`}
                  value={formData.weight?.value || ''}
                  onChange={(e) => {
                    setFormData({
                      ...formData,
                      weight: {
                        value: parseFloat(e.target.value) || 0,
                        unit: formData.weight?.unit || 'kg',
                      },
                    });
                    if (errors.weight) setErrors({ ...errors, weight: '' });
                  }}
                  disabled={!editing}
                  min="0"
                  step="0.1"
                />
                {errors.weight && <div className="invalid-feedback">{errors.weight}</div>}
                <select
                  className="form-select"
                  value={formData.weight?.unit || 'kg'}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      weight: {
                        value: formData.weight?.value || 0,
                        unit: e.target.value as 'kg' | 'lbs',
                      },
                    })
                  }
                  disabled={!editing}
                >
                  <option value="kg">kg</option>
                  <option value="lbs">lbs</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Medical Conditions */}
      <div className="card mb-4">
        <div className="card-header">
          <h5 className="mb-0">Medical Conditions</h5>
        </div>
        <div className="card-body">
          {formData.medicalConditions && formData.medicalConditions.length > 0 && (
            <div className="mb-3">
              {formData.medicalConditions.map((condition, index) => (
                <span key={index} className="badge bg-secondary me-2 mb-2" style={{ fontSize: '1rem', padding: '8px 12px' }}>
                  {condition}
                  {editing && (
                    <button
                      className="btn-close ms-2"
                      style={{ fontSize: '0.6rem' }}
                      onClick={() => removeMedicalCondition(index)}
                      aria-label="Remove"
                    />
                  )}
                </span>
              ))}
            </div>
          )}

          {editing && (
            <div className="input-group">
              <input
                type="text"
                className="form-control"
                placeholder="Enter medical condition and press Enter"
                value={newMedicalCondition}
                onChange={(e) => setNewMedicalCondition(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addMedicalCondition();
                  }
                }}
              />
              <button 
                className="btn btn-primary" 
                onClick={(e) => {
                  e.preventDefault();
                  addMedicalCondition();
                }}
              >
                Add
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Import Data Section */}
      <div className="card">
        <div className="card-header">
          <h5 className="mb-0">Import Data</h5>
        </div>
        <div className="card-body">
          <p className="text-muted mb-4">
            Connect your health apps and devices to import your data and get a complete overview of your health.
          </p>
          <div className="row">
            <div className="col-md-4 col-sm-6 mb-3">
              <div className="card h-100 border" style={{ cursor: 'pointer', transition: 'all 0.2s' }}>
                <div className="card-body text-center">
                  <div className="mb-3" style={{ fontSize: '2.5rem' }}>📱</div>
                  <h6 className="card-title">Google Fit</h6>
                  <button className="btn btn-outline-primary btn-sm w-100 mt-2">
                    Connect
                  </button>
                </div>
              </div>
            </div>
            <div className="col-md-4 col-sm-6 mb-3">
              <div className="card h-100 border" style={{ cursor: 'pointer', transition: 'all 0.2s' }}>
                <div className="card-body text-center">
                  <div className="mb-3" style={{ fontSize: '2.5rem' }}>🍎</div>
                  <h6 className="card-title">Apple Health</h6>
                  <button className="btn btn-outline-primary btn-sm w-100 mt-2">
                    Connect
                  </button>
                </div>
              </div>
            </div>
            <div className="col-md-4 col-sm-6 mb-3">
              <div className="card h-100 border" style={{ cursor: 'pointer', transition: 'all 0.2s' }}>
                <div className="card-body text-center">
                  <div className="mb-3" style={{ fontSize: '2.5rem' }}>⌚</div>
                  <h6 className="card-title">Garmin Connect</h6>
                  <button className="btn btn-outline-primary btn-sm w-100 mt-2">
                    Connect
                  </button>
                </div>
              </div>
            </div>
            <div className="col-md-4 col-sm-6 mb-3">
              <div className="card h-100 border" style={{ cursor: 'pointer', transition: 'all 0.2s' }}>
                <div className="card-body text-center">
                  <div className="mb-3" style={{ fontSize: '2.5rem' }}>💪</div>
                  <h6 className="card-title">Fitbit</h6>
                  <button className="btn btn-outline-primary btn-sm w-100 mt-2">
                    Connect
                  </button>
                </div>
              </div>
            </div>
            <div className="col-md-4 col-sm-6 mb-3">
              <div className="card h-100 border" style={{ cursor: 'pointer', transition: 'all 0.2s' }}>
                <div className="card-body text-center">
                  <div className="mb-3" style={{ fontSize: '2.5rem' }}>💍</div>
                  <h6 className="card-title">Oura Ring</h6>
                  <button className="btn btn-outline-primary btn-sm w-100 mt-2">
                    Connect
                  </button>
                </div>
              </div>
            </div>
            <div className="col-md-4 col-sm-6 mb-3">
              <div className="card h-100 border" style={{ cursor: 'pointer', transition: 'all 0.2s' }}>
                <div className="card-body text-center">
                  <div className="mb-3" style={{ fontSize: '2.5rem' }}>⌚</div>
                  <h6 className="card-title">Whoop</h6>
                  <button className="btn btn-outline-primary btn-sm w-100 mt-2">
                    Connect
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;

