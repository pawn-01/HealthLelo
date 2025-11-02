import { useEffect, useState } from 'react';
import { fitnessAPI } from '../services/api';
import { FitnessActivity, FitnessGoal } from '../types';
import { FaDumbbell, FaClock, FaFire, FaPlus, FaTrash, FaEdit } from 'react-icons/fa';
import { format } from 'date-fns';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Fitness = () => {
  const [activities, setActivities] = useState<FitnessActivity[]>([]);
  const [goals, setGoals] = useState<FitnessGoal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<FitnessGoal | null>(null);
  const [formData, setFormData] = useState({
    activityType: 'Running' as const,
    duration: { value: 30, unit: 'minutes' as const },
    distance: { value: 5, unit: 'km' as const },
    intensity: 'Moderate' as const,
    notes: '',
    date: new Date().toISOString().split('T')[0],
  });
  const [goalFormData, setGoalFormData] = useState({ goal: '', progress: 0 });
  const [estimatedCalories, setEstimatedCalories] = useState(0);
  
  // Filter states
  const [filterActivityType, setFilterActivityType] = useState<string>('');
  const [filterStartDate, setFilterStartDate] = useState<string>('');
  const [filterEndDate, setFilterEndDate] = useState<string>('');
  const [viewMode, setViewMode] = useState<'list' | 'table'>('table');

  useEffect(() => {
    fetchData();
  }, [filterActivityType, filterStartDate, filterEndDate]);

  useEffect(() => {
    calculateCalories();
  }, [formData]);

  const fetchData = async () => {
    try {
      const params: any = { limit: 1000 }; // Get all activities
      if (filterActivityType) params.activityType = filterActivityType;
      if (filterStartDate) params.startDate = filterStartDate;
      if (filterEndDate) params.endDate = filterEndDate;
      
      const [activitiesRes, goalsRes] = await Promise.all([
        fitnessAPI.getActivities(params),
        fitnessAPI.getGoals(),
      ]);
      setActivities(activitiesRes.data.activities || []);
      setGoals(goalsRes.data.goals || []);
    } catch (error) {
      console.error('Error fetching fitness data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateCalories = () => {
    // Simple estimation: duration (min) * intensity factor * base (3.5)
    const intensityFactors = { Low: 3, Moderate: 5, High: 8, 'Very High': 10 };
    const durationMinutes = formData.duration.unit === 'hours' ? formData.duration.value * 60 : formData.duration.value;
    const factor = intensityFactors[formData.intensity] || 5;
    const calories = Math.round(durationMinutes * factor * (70 / 60)); // Assuming 70kg average weight
    setEstimatedCalories(calories);
  };

  const validateForm = (): boolean => {
    // Validate duration
    const durationMinutes = formData.duration.unit === 'hours' 
      ? formData.duration.value * 60 
      : formData.duration.value;
    
    if (durationMinutes <= 0) {
      alert('Duration must be greater than 0');
      return false;
    }
    
    // Validate unrealistic duration (more than 12 hours)
    if (durationMinutes > 720) {
      alert('Duration cannot exceed 12 hours. Please enter a realistic value.');
      return false;
    }
    
    // Validate distance if provided
    if (formData.distance && formData.distance.value > 0) {
      const distanceKm = formData.distance.unit === 'km'
        ? formData.distance.value
        : formData.distance.unit === 'miles'
        ? formData.distance.value * 1.60934
        : formData.distance.value / 1000;
      
      // Check if distance is realistic for the duration
      const avgSpeedKmh = distanceKm / (durationMinutes / 60);
      
      // Unrealistic speeds: running > 30 km/h, cycling > 50 km/h
      if (formData.activityType === 'Running' && avgSpeedKmh > 30) {
        alert('Distance and duration combination is unrealistic for running. Average speed too high.');
        return false;
      }
      if (formData.activityType === 'Cycling' && avgSpeedKmh > 50) {
        alert('Distance and duration combination is unrealistic for cycling. Average speed too high.');
        return false;
      }
      if (formData.activityType === 'Walking' && avgSpeedKmh > 8) {
        alert('Distance and duration combination is unrealistic for walking. Average speed too high.');
        return false;
      }
    }
    
    // Validate date (cannot be in future)
    const selectedDate = new Date(formData.date);
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    if (selectedDate > today) {
      alert('Date cannot be in the future');
      return false;
    }
    
    // Validate date not too far in past (more than 1 year)
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    if (selectedDate < oneYearAgo) {
      alert('Date cannot be more than 1 year in the past');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      await fitnessAPI.logActivity(formData);
      setShowModal(false);
      setFormData({
        activityType: 'Running',
        duration: { value: 30, unit: 'minutes' },
        distance: { value: 5, unit: 'km' },
        intensity: 'Moderate',
        notes: '',
        date: new Date().toISOString().split('T')[0],
      });
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to log activity');
    }
  };

  const handleDeleteActivity = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this activity?')) {
      return;
    }
    try {
      await fitnessAPI.deleteActivity(id);
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to delete activity');
    }
  };

  const handleGoalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingGoal) {
        // Update existing goal
        const updatedGoals = goals.map(g => 
          g._id === editingGoal._id 
            ? { ...g, goal: goalFormData.goal, progress: goalFormData.progress }
            : g
        );
        await fitnessAPI.updateGoals(updatedGoals);
      } else {
        // Add new goal
        await fitnessAPI.setGoals([{ goal: goalFormData.goal, progress: goalFormData.progress }]);
      }
      setShowGoalModal(false);
      setEditingGoal(null);
      setGoalFormData({ goal: '', progress: 0 });
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to save goal');
    }
  };

  const handleDeleteGoal = async (goalId: string) => {
    if (!window.confirm('Are you sure you want to delete this goal?')) {
      return;
    }
    try {
      const updatedGoals = goals.filter(g => g._id !== goalId);
      await fitnessAPI.updateGoals(updatedGoals);
      fetchData();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to delete goal');
    }
  };

  const handleEditGoal = (goal: FitnessGoal) => {
    setEditingGoal(goal);
    setGoalFormData({ goal: goal.goal, progress: goal.progress });
    setShowGoalModal(true);
  };

  const clearFilters = () => {
    setFilterActivityType('');
    setFilterStartDate('');
    setFilterEndDate('');
  };

  const totalDuration = activities.reduce((sum, act) => {
    const mins = act.duration.unit === 'hours' ? act.duration.value * 60 : act.duration.value;
    return sum + mins;
  }, 0);

  const chartData = activities.slice(0, 10).reverse().map((act, index) => ({
    name: format(new Date(act.date), 'MMM dd'),
    calories: act.calories,
    distance: act.distance?.value || 0,
  }));

  const activityStats = activities.reduce((acc, act) => {
    if (!acc[act.activityType]) {
      acc[act.activityType] = { count: 0, calories: 0 };
    }
    acc[act.activityType].count++;
    acc[act.activityType].calories += act.calories;
    return acc;
  }, {} as Record<string, { count: number; calories: number }>);

  const monthlyData = Array.from({ length: 10 }, (_, i) => {
    const date = new Date();
    date.setMonth(date.getMonth() - (9 - i));
    const monthActivities = activities.filter(
      (act) => format(new Date(act.date), 'MMM') === format(date, 'MMM')
    );
    return {
      name: format(date, 'MMM'),
      calories: monthActivities.reduce((sum, act) => sum + act.calories, 0),
      distance: monthActivities.reduce((sum, act) => sum + (act.distance?.value || 0), 0),
    };
  });

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Fitness Activity Tracking</h2>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <FaPlus className="me-2" />
          Log Workout
        </button>
      </div>

      {/* Summary Cards */}
      <div className="row mb-4">
        <div className="col-md-4 mb-3">
          <div className="card">
            <div className="card-body text-center">
              <FaDumbbell className="text-primary mb-2" style={{ fontSize: '2rem' }} />
              <h3>{activities.length}</h3>
              <p className="text-muted mb-0">Total Workouts</p>
            </div>
          </div>
        </div>
        <div className="col-md-4 mb-3">
          <div className="card">
            <div className="card-body text-center">
              <FaClock className="text-info mb-2" style={{ fontSize: '2rem' }} />
              <h3>{(totalDuration / 60).toFixed(1)} hrs</h3>
              <p className="text-muted mb-0">Total Duration</p>
            </div>
          </div>
        </div>
        <div className="col-md-4 mb-3">
          <div className="card">
            <div className="card-body text-center">
              <FaFire className="text-warning mb-2" style={{ fontSize: '2rem' }} />
              <h3>
                {activities.reduce((sum, act) => sum + act.calories, 0)}{' '}
                kcal
              </h3>
              <p className="text-muted mb-0">Total Calories</p>
            </div>
          </div>
        </div>
      </div>

      {/* Log Workout Modal */}
      {showModal && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Log Your Workout</h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)} />
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Activity Type</label>
                    <select
                      className="form-select"
                      value={formData.activityType}
                      onChange={(e) => setFormData({ ...formData, activityType: e.target.value as any })}
                      required
                    >
                      <option value="Running">Running</option>
                      <option value="Cycling">Cycling</option>
                      <option value="Gym Workout">Gym Workout</option>
                      <option value="Walking">Walking</option>
                      <option value="Swimming">Swimming</option>
                      <option value="Yoga">Yoga</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Duration</label>
                    <div className="input-group">
                      <input
                        type="number"
                        className="form-control"
                        value={formData.duration.value}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            duration: { ...formData.duration, value: parseFloat(e.target.value) },
                          })
                        }
                        required
                        min="0"
                      />
                      <select
                        className="form-select"
                        value={formData.duration.unit}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            duration: { ...formData.duration, unit: e.target.value as 'minutes' | 'hours' },
                          })
                        }
                      >
                        <option value="minutes">minutes</option>
                        <option value="hours">hours</option>
                      </select>
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Distance (optional)</label>
                    <div className="input-group">
                      <input
                        type="number"
                        className="form-control"
                        value={formData.distance.value}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            distance: { ...formData.distance, value: parseFloat(e.target.value) },
                          })
                        }
                        min="0"
                        step="0.1"
                      />
                      <select
                        className="form-select"
                        value={formData.distance.unit}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            distance: { ...formData.distance, unit: e.target.value as 'km' | 'miles' | 'meters' },
                          })
                        }
                      >
                        <option value="km">km</option>
                        <option value="miles">miles</option>
                        <option value="meters">meters</option>
                      </select>
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Intensity</label>
                    <select
                      className="form-select"
                      value={formData.intensity}
                      onChange={(e) => setFormData({ ...formData, intensity: e.target.value as any })}
                      required
                    >
                      <option value="Low">Low</option>
                      <option value="Moderate">Moderate</option>
                      <option value="High">High</option>
                      <option value="Very High">Very High</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Notes (optional)</label>
                    <textarea
                      className="form-control"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      rows={3}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Date</label>
                    <input
                      type="date"
                      className="form-control"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      required
                    />
                  </div>
                  <div className="alert alert-info">
                    <strong>Estimated Calories Burned: {estimatedCalories} kcal</strong>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Add Workout
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="card mb-4">
        <div className="card-header">
          <h5 className="mb-0">Filter Activities</h5>
        </div>
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label">Activity Type</label>
              <select
                className="form-select"
                value={filterActivityType}
                onChange={(e) => setFilterActivityType(e.target.value)}
              >
                <option value="">All Activities</option>
                <option value="Running">Running</option>
                <option value="Cycling">Cycling</option>
                <option value="Gym Workout">Gym Workout</option>
                <option value="Walking">Walking</option>
                <option value="Swimming">Swimming</option>
                <option value="Yoga">Yoga</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label">Start Date</label>
              <input
                type="date"
                className="form-control"
                value={filterStartDate}
                onChange={(e) => setFilterStartDate(e.target.value)}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">End Date</label>
              <input
                type="date"
                className="form-control"
                value={filterEndDate}
                onChange={(e) => setFilterEndDate(e.target.value)}
              />
            </div>
            <div className="col-md-2 d-flex align-items-end">
              <button className="btn btn-outline-secondary w-100" onClick={clearFilters}>
                Clear Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="row mb-4">
        <div className="col-md-6 mb-3">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">Calories Burned Over Time</h5>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="calories" fill="#20c997" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        <div className="col-md-6 mb-3">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">Distance Covered Over Time</h5>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="distance" stroke="#6f42c1" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Activities Table */}
      <div className="card mb-4">
        <div className="card-header d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Activity History</h5>
          <div className="btn-group" role="group">
            <button
              type="button"
              className={`btn btn-sm ${viewMode === 'table' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setViewMode('table')}
            >
              Table View
            </button>
            <button
              type="button"
              className={`btn btn-sm ${viewMode === 'list' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setViewMode('list')}
            >
              List View
            </button>
          </div>
        </div>
        <div className="card-body">
          {loading ? (
            <p className="text-muted">Loading...</p>
          ) : activities.length > 0 ? (
            viewMode === 'table' ? (
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Activity Type</th>
                      <th>Duration</th>
                      <th>Distance</th>
                      <th>Intensity</th>
                      <th>Calories</th>
                      <th>Notes</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activities.map((activity) => (
                      <tr key={activity._id}>
                        <td>{format(new Date(activity.date), 'MMM dd, yyyy')}</td>
                        <td><strong>{activity.activityType}</strong></td>
                        <td>{activity.duration.value} {activity.duration.unit}</td>
                        <td>
                          {activity.distance 
                            ? `${activity.distance.value} ${activity.distance.unit}`
                            : '-'}
                        </td>
                        <td>
                          <span className={`badge ${
                            activity.intensity === 'Low' ? 'bg-info' :
                            activity.intensity === 'Moderate' ? 'bg-success' :
                            activity.intensity === 'High' ? 'bg-warning' : 'bg-danger'
                          }`}>
                            {activity.intensity}
                          </span>
                        </td>
                        <td><strong className="text-primary">{activity.calories} kcal</strong></td>
                        <td>
                          <small className="text-muted">{activity.notes || '-'}</small>
                        </td>
                        <td>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDeleteActivity(activity._id)}
                          >
                            <FaTrash />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="list-group">
                {activities.map((activity) => (
                  <div key={activity._id} className="list-group-item">
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <h6 className="mb-1">{activity.activityType}</h6>
                        <p className="mb-1 small text-muted">{activity.notes || 'No notes'}</p>
                        <small>
                          {activity.duration.value} {activity.duration.unit}
                          {activity.distance && ` • ${activity.distance.value} ${activity.distance.unit}`}
                          {' • '}
                          <span className={`badge ${
                            activity.intensity === 'Low' ? 'bg-info' :
                            activity.intensity === 'Moderate' ? 'bg-success' :
                            activity.intensity === 'High' ? 'bg-warning' : 'bg-danger'
                          }`}>
                            {activity.intensity}
                          </span>
                        </small>
                      </div>
                      <div className="text-end">
                        <strong className="text-primary d-block mb-1">{activity.calories} kcal</strong>
                        <small className="text-muted d-block mb-2">{format(new Date(activity.date), 'MMM dd, yyyy')}</small>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDeleteActivity(activity._id)}
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            <p className="text-muted">No activities found. {filterActivityType || filterStartDate || filterEndDate ? 'Try adjusting your filters.' : 'Start tracking your workouts!'}</p>
          )}
        </div>
      </div>

      {/* Fitness Goals */}
      <div className="card">
        <div className="card-header d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Fitness Goals</h5>
          <button 
            className="btn btn-sm btn-primary" 
            onClick={() => {
              setEditingGoal(null);
              setGoalFormData({ goal: '', progress: 0 });
              setShowGoalModal(true);
            }}
          >
            <FaPlus className="me-1" />
            Add Goal
          </button>
        </div>
        <div className="card-body">
          {goals.length > 0 ? (
            <div className="list-group">
              {goals.map((goal) => (
                <div key={goal._id} className="list-group-item">
                  <div className="d-flex justify-content-between align-items-center">
                    <div className="flex-grow-1">
                      <strong>{goal.goal}</strong>
                      <div className="progress mt-2" style={{ height: '10px', maxWidth: '400px' }}>
                        <div
                          className="progress-bar"
                          role="progressbar"
                          style={{ width: `${Math.min(100, Math.abs(goal.progress))}%` }}
                          aria-valuenow={goal.progress}
                          aria-valuemin={0}
                        />
                      </div>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      <span className="badge bg-primary">{goal.progress}</span>
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => handleEditGoal(goal)}
                      >
                        <FaEdit />
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDeleteGoal(goal._id)}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted">No fitness goals set. Create one to stay motivated!</p>
          )}
        </div>
      </div>

      {/* Goal Modal */}
      {showGoalModal && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editingGoal ? 'Edit Goal' : 'Add New Goal'}</h5>
                <button type="button" className="btn-close" onClick={() => {
                  setShowGoalModal(false);
                  setEditingGoal(null);
                  setGoalFormData({ goal: '', progress: 0 });
                }} />
              </div>
              <form onSubmit={handleGoalSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Goal Description</label>
                    <input
                      type="text"
                      className="form-control"
                      value={goalFormData.goal}
                      onChange={(e) => setGoalFormData({ ...goalFormData, goal: e.target.value })}
                      placeholder="e.g., Run 100 km this month"
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Current Progress</label>
                    <input
                      type="number"
                      className="form-control"
                      value={goalFormData.progress}
                      onChange={(e) => setGoalFormData({ ...goalFormData, progress: parseFloat(e.target.value) || 0 })}
                      min="0"
                      step="0.1"
                      required
                    />
                    <small className="form-text text-muted">
                      Enter your current progress value (e.g., 50 for 50 km, 1000 for 1000 calories)
                    </small>
                  </div>
                </div>
                <div className="modal-footer">
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    onClick={() => {
                      setShowGoalModal(false);
                      setEditingGoal(null);
                      setGoalFormData({ goal: '', progress: 0 });
                    }}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingGoal ? 'Update Goal' : 'Add Goal'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Fitness;

