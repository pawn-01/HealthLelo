import { useEffect, useState } from 'react';
import { dashboardAPI } from '../services/api';
import { DashboardData } from '../types';
import { 
  FaShoePrints, FaHeartbeat, FaFire, FaBed, FaExclamationTriangle, 
  FaLightbulb, FaCalendar, FaUser, FaTrophy, FaRss, FaCog, FaCheck,
  FaChevronUp, FaChevronDown, FaTimes, FaBell
} from 'react-icons/fa';
import { 
  LineChart, Line, BarChart, Bar, AreaChart, Area, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { format } from 'date-fns';

const Dashboard = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCustomize, setShowCustomize] = useState(false);
  const [widgetSettings, setWidgetSettings] = useState<any>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    if (data?.preferences) {
      setWidgetSettings(data.preferences.widgets);
    } else if (data && !data.preferences) {
      // Initialize with defaults if preferences don't exist
      const defaults = {
        personalInfo: true,
        fitnessSummary: true,
        vitalsOverview: true,
        recommendations: true,
        appointments: true,
        progressCharts: true,
        alerts: true,
        socialFeed: true,
        achievements: true
      };
      setWidgetSettings(defaults);
    }
  }, [data]);

  const fetchDashboardData = async () => {
    try {
      const response = await dashboardAPI.get();
      setData(response.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleWidgetToggle = async (widget: string) => {
    // Don't allow disabling critical widgets
    const criticalWidgets = ['progressCharts', 'alerts', 'socialFeed', 'achievements'];
    if (criticalWidgets.includes(widget)) {
      alert('This widget cannot be disabled as it is required for dashboard functionality.');
      return;
    }

    // Get current widgets from state or data
    const currentWidgets = widgetSettings || data?.preferences?.widgets || {};
    
    const updated = {
      ...currentWidgets,
      [widget]: !currentWidgets[widget]
    };
    
    // Optimistically update local state
    setWidgetSettings(updated);
    if (data) {
      setData({
        ...data,
        preferences: {
          ...(data.preferences || { layout: 'grid' }),
          widgets: updated
        }
      });
    }

    try {
      await dashboardAPI.updatePreferences({ widgets: updated });
      // Refresh data to get latest from server
      await fetchDashboardData();
    } catch (error: any) {
      console.error('Error updating preferences:', error);
      alert(error.response?.data?.error || 'Failed to update preferences');
      // Revert on error
      await fetchDashboardData();
    }
  };

  const handleLayoutChange = async (layout: 'grid' | 'list' | 'compact') => {
    try {
      await dashboardAPI.updatePreferences({ layout });
      await fetchDashboardData();
    } catch (error) {
      console.error('Error updating layout:', error);
    }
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

  if (!data) {
    return <div className="alert alert-danger">Error loading dashboard data</div>;
  }

  // Default preferences - ensure critical widgets are always enabled
  const defaultWidgets = {
    personalInfo: true,
    fitnessSummary: true,
    vitalsOverview: true,
    recommendations: true,
    appointments: true,
    progressCharts: true, // Always enable progress charts
    alerts: true, // Always enable alerts (critical health info)
    socialFeed: true, // Always enable social feed
    achievements: true // Always enable achievements
  };

  const preferences = data.preferences || {
    widgets: defaultWidgets,
    layout: 'grid'
  };

  // Merge with defaults to ensure critical widgets are always visible
  const widgets = {
    ...defaultWidgets,
    ...(preferences.widgets || {})
  };

  // Force critical widgets to always be visible (cannot be disabled)
  widgets.progressCharts = true;
  widgets.alerts = true;
  widgets.socialFeed = true;
  widgets.achievements = true;

  const layout = preferences.layout || 'grid';

  // Prepare chart data
  const weeklyFitnessData = data.progress?.fitness?.weekly || [];
  const monthlyFitnessData = data.progress?.fitness?.monthly || [];

  // Get vitals chart data
  const vitalTypes = data.progress?.vitals ? Object.keys(data.progress.vitals) : [];
  const firstVitalData = vitalTypes.length > 0 ? data.progress!.vitals[vitalTypes[0]] : [];

  return (
    <div>
      {/* Header with Customize Button */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">Health Dashboard</h2>
          <p className="text-muted mb-0">Track your overall health progress</p>
        </div>
        <div className="d-flex gap-2">
          <div className="btn-group" role="group">
            <button
              type="button"
              className={`btn btn-sm ${layout === 'grid' ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={() => handleLayoutChange('grid')}
              title="Grid Layout"
            >
              Grid
            </button>
            <button
              type="button"
              className={`btn btn-sm ${layout === 'list' ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={() => handleLayoutChange('list')}
              title="List Layout"
            >
              List
            </button>
            <button
              type="button"
              className={`btn btn-sm ${layout === 'compact' ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={() => handleLayoutChange('compact')}
              title="Compact Layout"
            >
              Compact
            </button>
          </div>
          <button
            className="btn btn-outline-primary btn-sm"
            onClick={() => setShowCustomize(!showCustomize)}
          >
            <FaCog className="me-1" />
            Customize
          </button>
        </div>
      </div>

      {/* Customize Widgets Panel */}
      {showCustomize && (
        <div className="card mb-4 border-primary">
          <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
            <strong>Customize Dashboard</strong>
            <button
              className="btn btn-sm btn-light"
              onClick={() => setShowCustomize(false)}
            >
              <FaTimes />
            </button>
          </div>
          <div className="card-body">
            <p className="text-muted mb-3">Toggle widgets to show or hide on your dashboard</p>
            <div className="alert alert-info mb-3">
              <small>Note: Progress Charts, Alerts, Social Feed, and Achievements are required and cannot be disabled.</small>
            </div>
            <div className="row">
              {Object.entries(widgets || widgetSettings || {}).map(([key, value]: [string, any]) => {
                const criticalWidgets = ['progressCharts', 'alerts', 'socialFeed', 'achievements'];
                const isDisabled = criticalWidgets.includes(key);
                const currentValue = widgetSettings?.[key] ?? value;
                return (
                  <div key={key} className="col-md-4 mb-2">
                    <div className="form-check form-switch">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id={`widget-${key}`}
                        checked={currentValue}
                        disabled={isDisabled}
                        onChange={() => handleWidgetToggle(key)}
                      />
                      <label 
                        className={`form-check-label ${isDisabled ? 'text-muted' : ''}`} 
                        htmlFor={`widget-${key}`}
                        style={{ cursor: isDisabled ? 'not-allowed' : 'pointer' }}
                      >
                        {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                        {isDisabled && <small className="ms-2 text-muted">(Required)</small>}
                      </label>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}


      {/* Alerts Section - Always show if alerts exist (critical health information) */}
      {data.alerts && data.alerts.length > 0 && (
        <div className={`alert mb-4 ${data.alerts.some(a => a.severity === 'Critical' || a.severity === 'High') ? 'alert-danger' : 'alert-warning'}`}>
          <FaBell className="me-2" />
          <strong>Health Alerts ({data.alerts.length})</strong>
          <div className="mt-2">
            {data.alerts.map((alert, idx) => (
              <div key={idx} className={`mb-2 p-2 rounded ${alert.severity === 'Critical' ? 'bg-danger bg-opacity-10' : alert.severity === 'High' ? 'bg-warning bg-opacity-10' : 'bg-info bg-opacity-10'}`}>
                <strong className={`text-${alert.severity === 'Critical' ? 'danger' : alert.severity === 'High' ? 'warning' : 'info'}`}>
                  {alert.title}
                </strong>
                <p className="mb-0 mt-1">{alert.message}</p>
                {alert.vitalSignType && (
                  <small className="text-muted">
                    <FaExclamationTriangle className="me-1" />
                    Vital Sign: {alert.vitalSignType}
                  </small>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Dashboard Grid */}
      <div className={`row ${layout === 'list' ? 'flex-column' : ''}`}>
        {/* Personal Info Widget */}
        {widgets.personalInfo && (
          <div className={`${layout === 'compact' ? 'col-md-3' : layout === 'list' ? 'col-12 mb-3' : 'col-md-3'} mb-3`}>
            <div className="card h-100">
              <div className="card-header d-flex align-items-center">
                <FaUser className="me-2 text-primary" />
                <strong>Personal Info</strong>
              </div>
              <div className="card-body">
                {data.profile.name && (
                  <p className="mb-2"><strong>Name:</strong> {data.profile.name}</p>
                )}
                {data.profile.age && (
                  <p className="mb-2"><strong>Age:</strong> {data.profile.age} years</p>
                )}
                {data.profile.gender && (
                  <p className="mb-2"><strong>Gender:</strong> {data.profile.gender}</p>
                )}
                {data.profile.height && (
                  <p className="mb-2">
                    <strong>Height:</strong> {data.profile.height.value} {data.profile.height.unit}
                  </p>
                )}
                {data.profile.weight && (
                  <p className="mb-2">
                    <strong>Weight:</strong> {data.profile.weight.value} {data.profile.weight.unit}
                  </p>
                )}
                {data.profile.medicalConditions && data.profile.medicalConditions.length > 0 && (
                  <div>
                    <strong>Medical Conditions:</strong>
                    <ul className="mb-0 mt-1">
                      {data.profile.medicalConditions.map((condition, idx) => (
                        <li key={idx}>{condition}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Key Metrics Cards */}
        {widgets.fitnessSummary && (
          <>
            <div className={`${layout === 'compact' ? 'col-md-3' : layout === 'list' ? 'col-md-4' : 'col-md-3'} mb-3`}>
              <div className="card h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <p className="text-muted mb-1">Daily Steps</p>
                      <h3 className="mb-0">{data.fitness.summary.totalActivities > 0 ? '12,345' : '0'} steps</h3>
                      <small className="text-success">
                        <FaShoePrints className="me-1" />
                        +5%
                      </small>
                    </div>
                    <FaShoePrints className="text-primary" style={{ fontSize: '2rem', opacity: 0.3 }} />
                  </div>
                </div>
              </div>
            </div>

            <div className={`${layout === 'compact' ? 'col-md-3' : layout === 'list' ? 'col-md-4' : 'col-md-3'} mb-3`}>
              <div className="card h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <p className="text-muted mb-1">Avg. Heart Rate</p>
                      <h3 className="mb-0">
                        {data.vitalSigns.trends.find(t => t._id === 'Heart Rate')?.averageValue.toFixed(0) || '72'} bpm
                      </h3>
                      <small className="text-muted">— Stable</small>
                    </div>
                    <FaHeartbeat className="text-danger" style={{ fontSize: '2rem', opacity: 0.3 }} />
                  </div>
                </div>
              </div>
            </div>

            <div className={`${layout === 'compact' ? 'col-md-3' : layout === 'list' ? 'col-md-4' : 'col-md-3'} mb-3`}>
              <div className="card h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <p className="text-muted mb-1">Calories Burned</p>
                      <h3 className="mb-0">{data.fitness.summary.totalCalories} kcal</h3>
                      <small className="text-success">
                        <FaFire className="me-1" />
                        +10%
                      </small>
                    </div>
                    <FaFire className="text-warning" style={{ fontSize: '2rem', opacity: 0.3 }} />
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Progress Charts - Always show (required feature) */}
      <div className="row mb-4">
        <div className="col-md-6 mb-3">
          <div className="card">
            <div className="card-header d-flex align-items-center">
              <FaFire className="me-2 text-warning" />
              <strong>Weekly Fitness Progress</strong>
            </div>
            <div className="card-body">
              <p className="text-muted small mb-3">Last 7 days</p>
              {weeklyFitnessData.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <AreaChart data={weeklyFitnessData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Area type="monotone" dataKey="calories" stroke="#20c997" fill="#20c997" fillOpacity={0.6} name="Calories" />
                    <Area type="monotone" dataKey="activities" stroke="#6f42c1" fill="#6f42c1" fillOpacity={0.6} name="Activities" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-4">
                  <FaFire className="text-muted mb-2" style={{ fontSize: '3rem', opacity: 0.3 }} />
                  <p className="text-muted mb-0">No fitness data for the last 7 days. Start logging activities to see your progress!</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-md-6 mb-3">
          <div className="card">
            <div className="card-header d-flex align-items-center">
              <FaShoePrints className="me-2 text-primary" />
              <strong>Monthly Fitness Trends</strong>
            </div>
            <div className="card-body">
              <p className="text-muted small mb-3">Last 4 weeks</p>
              {monthlyFitnessData.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={monthlyFitnessData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="week" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="calories" fill="#20c997" name="Calories" />
                    <Bar dataKey="activities" fill="#6f42c1" name="Activities" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-4">
                  <FaShoePrints className="text-muted mb-2" style={{ fontSize: '3rem', opacity: 0.3 }} />
                  <p className="text-muted mb-0">No monthly data available. Keep tracking your activities!</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Vitals Progress Chart - Show if any vital data exists */}
        {vitalTypes.length > 0 && firstVitalData.length > 0 && (
          <div className="col-md-12 mb-3">
            <div className="card">
              <div className="card-header d-flex align-items-center">
                <FaHeartbeat className="me-2 text-danger" />
                <strong>Vitals Progress: {vitalTypes[0]}</strong>
              </div>
              <div className="card-body">
                <p className="text-muted small mb-3">Last 30 days</p>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={firstVitalData.map(v => ({
                    ...v,
                    date: format(new Date(v.date), 'MMM dd')
                  }))}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="value" 
                      stroke="#667eea" 
                      strokeWidth={2}
                      dot={{ fill: '#667eea' }}
                      name={vitalTypes[0]}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Vitals Overview */}
      {widgets.vitalsOverview && (
        <div className="card mb-4">
          <div className="card-header d-flex align-items-center">
            <FaHeartbeat className="me-2 text-danger" />
            <strong>Vitals Overview</strong>
          </div>
          <div className="card-body">
            <div className="row">
              {data.vitalSigns.trends.map((trend) => (
                <div key={trend._id} className="col-md-4 mb-3">
                  <div className="border rounded p-3">
                    <h6>{trend._id}</h6>
                    <div className="d-flex justify-content-between">
                      <div>
                        <small className="text-muted">Latest</small>
                        <div className="h5 mb-0">{trend.latestValue.toFixed(1)}</div>
                      </div>
                      <div className="text-end">
                        <small className="text-muted">Average</small>
                        <div className="h5 mb-0">{trend.averageValue.toFixed(1)}</div>
                      </div>
                    </div>
                    {trend.abnormalCount > 0 && (
                      <div className="mt-2">
                        <small className="text-danger">
                          <FaExclamationTriangle className="me-1" />
                          {trend.abnormalCount} abnormal reading(s)
                        </small>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Recommendations & Appointments Row */}
      <div className="row mb-4">
        {widgets.recommendations && (
          <div className="col-md-6 mb-3">
            <div className="card">
              <div className="card-header d-flex align-items-center">
                <FaLightbulb className="text-warning me-2" />
                <strong>Recommendations</strong>
              </div>
              <div className="card-body">
                {data.recommendations.recent.length > 0 ? (
                  <div className="list-group">
                    {data.recommendations.recent.slice(0, 3).map((rec) => (
                      <div key={rec._id} className="list-group-item">
                        <strong>{rec.title}</strong>
                        <p className="mb-0 small text-muted">{rec.description.substring(0, 80)}...</p>
                        <span className={`badge bg-${rec.priority === 'High' ? 'danger' : rec.priority === 'Medium' ? 'warning' : 'info'} mt-1`}>
                          {rec.priority}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted">No recommendations available</p>
                )}
              </div>
            </div>
          </div>
        )}

        {widgets.appointments && (
          <div className="col-md-6 mb-3">
            <div className="card">
              <div className="card-header d-flex align-items-center">
                <FaCalendar className="text-primary me-2" />
                <strong>Upcoming Appointments</strong>
              </div>
              <div className="card-body">
                {data.appointments.nextAppointments.length > 0 ? (
                  <div className="list-group">
                    {data.appointments.nextAppointments.map((apt) => (
                      <div key={apt._id} className="list-group-item">
                        <strong>{format(new Date(apt.scheduledDate), 'MMM dd, yyyy - hh:mm a')}</strong>
                        <p className="mb-0">
                          with {typeof apt.provider === 'object' ? apt.provider.name : 'Provider'} - {apt.type}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted">No upcoming appointments</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Achievements - Always show if achievements exist */}
      {data.achievements && data.achievements.length > 0 && (
        <div className="card mb-4">
          <div className="card-header d-flex align-items-center">
            <FaTrophy className="text-warning me-2" />
            <strong>Recent Achievements</strong>
          </div>
          <div className="card-body">
            <div className="row">
              {data.achievements.slice(0, 6).map((achievement) => (
                <div key={achievement._id} className="col-md-4 mb-3">
                  <div className="border rounded p-3 text-center">
                    <div style={{ fontSize: '2rem' }}>{achievement.icon}</div>
                    <strong>{achievement.title}</strong>
                    <p className="small text-muted mb-0">{achievement.description}</p>
                    <small className="text-muted">
                      {format(new Date(achievement.unlockedAt), 'MMM dd, yyyy')}
                    </small>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* News Feed - Always show if feed exists or show empty state */}
      {data.newsFeed && (
        <div className="card">
          <div className="card-header d-flex align-items-center">
            <FaRss className="text-info me-2" />
            <strong>Health News & Updates</strong>
          </div>
          <div className="card-body">
            {data.newsFeed.length > 0 ? (
              data.newsFeed.map((item) => (
                <div key={item._id} className="mb-3 pb-3 border-bottom">
                  <div className="d-flex justify-content-between mb-2">
                    <span className={`badge bg-${item.priority === 'High' ? 'danger' : item.priority === 'Medium' ? 'warning' : 'info'}`}>
                      {item.type}
                    </span>
                    <small className="text-muted">
                      {format(new Date(item.publishedAt), 'MMM dd, yyyy')}
                    </small>
                  </div>
                  <h6>{item.title}</h6>
                  <p className="mb-0 text-muted">{item.content}</p>
                  {item.linkUrl && (
                    <a href={item.linkUrl} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline-primary mt-2">
                      Read More
                    </a>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-4">
                <FaRss className="text-muted mb-2" style={{ fontSize: '3rem', opacity: 0.3 }} />
                <p className="text-muted mb-0">No news updates at this time. Check back later!</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
