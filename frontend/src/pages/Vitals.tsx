import { useEffect, useState, useMemo } from 'react';
import { vitalSignsAPI, notificationsAPI } from '../services/api';
import { VitalSign, Alert } from '../types';
import { FaHeartbeat, FaTint, FaWeight, FaThermometerHalf, FaPlus, FaExclamationTriangle, FaCheck } from 'react-icons/fa';
import { format } from 'date-fns';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Vitals = () => {
  const [vitalSigns, setVitalSigns] = useState<VitalSign[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  
  // Filter states
  const [filterType, setFilterType] = useState<string>('');
  const [filterStartDate, setFilterStartDate] = useState<string>('');
  const [filterEndDate, setFilterEndDate] = useState<string>('');

  // Helper function to get today's date in YYYY-MM-DD format
  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const [formData, setFormData] = useState<{
    type: 'Blood Pressure' | 'Heart Rate' | 'Weight' | 'Blood Sugar' | 'Cholesterol' | 'Temperature';
    value: number;
    systolic: number;
    diastolic: number;
    unit: string;
    notes: string;
    date: string;
  }>({
    type: 'Heart Rate',
    value: 0,
    systolic: 0,
    diastolic: 0,
    unit: '',
    notes: '',
    date: getTodayDate(), // Always initialize with today's date
  });


  const [validationErrors, setValidationErrors] = useState<{
    systolic?: string;
    diastolic?: string;
    value?: string;
  }>({});

  // Real-time validation function
  const validateVitalSignValue = (
    type: string,
    value: number | undefined,
    systolic?: number | undefined,
    diastolic?: number | undefined,
    unit?: string
  ) => {
    const errors: { systolic?: string; diastolic?: string; value?: string } = {};

    if (type === 'Blood Pressure') {
      if (systolic !== undefined) {
        if (systolic < 70 || systolic > 250) {
          errors.systolic = 'Systolic must be between 70-250 mmHg';
        } else if (systolic >= 140 || (diastolic !== undefined && diastolic >= 90)) {
          errors.systolic = 'Warning: This reading indicates high blood pressure (Hypertension)';
        } else if (systolic >= 120 || (diastolic !== undefined && diastolic >= 80)) {
          errors.systolic = 'Warning: This reading indicates prehypertension';
        } else {
          errors.systolic = '';
        }
      }
      if (diastolic !== undefined) {
        if (diastolic < 40 || diastolic > 150) {
          errors.diastolic = 'Diastolic must be between 40-150 mmHg';
        } else if (diastolic >= 90 || (systolic !== undefined && systolic >= 140)) {
          errors.diastolic = 'Warning: This reading indicates high blood pressure (Hypertension)';
        } else if (diastolic >= 80 || (systolic !== undefined && systolic >= 120)) {
          errors.diastolic = 'Warning: This reading indicates prehypertension';
        } else {
          errors.diastolic = '';
        }
      }
    } else if (value !== undefined && value > 0) {
      switch (type) {
        case 'Heart Rate':
          if (value < 40 || value > 200) {
            errors.value = 'Heart rate must be between 40-200 bpm';
          } else if (value < 50 || value > 120) {
            errors.value = 'Warning: Heart rate outside normal range (50-120 bpm for adults)';
          } else {
            errors.value = '';
          }
          break;
        case 'Blood Sugar':
          if (value < 50 || value > 400) {
            errors.value = 'Blood sugar must be between 50-400 mg/dL';
          } else if (value < 70 || value > 140) {
            errors.value = 'Warning: Blood sugar outside normal range (70-140 mg/dL)';
          } else {
            errors.value = '';
          }
          break;
        case 'Cholesterol':
          if (value < 100 || value > 400) {
            errors.value = 'Cholesterol must be between 100-400 mg/dL';
          } else if (value >= 200) {
            errors.value = 'Warning: Cholesterol level is high (normal: below 200 mg/dL)';
          } else {
            errors.value = '';
          }
          break;
        case 'Temperature':
          const tempUnit = unit || '°F';
          
          // Only validate if value is greater than 0
          if (value > 0) {
            // Validate based on the entered unit
            if (tempUnit === '°C' || tempUnit === 'C') {
              // Celsius validation
              if (value < 34 || value > 42) {
                errors.value = 'Temperature must be between 34-42°C';
              } else if (value >= 36.1 && value <= 37.2) {
                // Normal range for Celsius: 36.1-37.2°C
                errors.value = '';
              } else {
                // Outside normal range but within acceptable range
                errors.value = 'Warning: Temperature outside normal range (36.1-37.2°C)';
              }
            } else {
              // Fahrenheit validation
              if (value < 93 || value > 108) {
                errors.value = 'Temperature must be between 93-108°F';
              } else if (value >= 97 && value <= 99) {
                // Normal range for Fahrenheit: 97-99°F
                errors.value = '';
              } else {
                // Outside normal range but within acceptable range
                errors.value = 'Warning: Temperature outside normal range (97-99°F)';
              }
            }
          } else {
            // Value is 0 or empty, clear errors
            errors.value = '';
          }
          break;
        case 'Weight':
          if (value < 20 || value > 500) {
            errors.value = 'Weight must be between 20-500 kg';
          } else {
            errors.value = '';
          }
          break;
      }
    }

    setValidationErrors(prev => ({ ...prev, ...errors }));
    return errors;
  };

  // Check if vitals are outdated when vitals data changes (but only check once per load)
  const [hasCheckedVitals, setHasCheckedVitals] = useState(false);

  // Check vital signs status
  const checkVitalsStatus = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Define all required vital types
    const requiredTypes = ['Blood Pressure', 'Heart Rate', 'Weight', 'Temperature', 'Blood Sugar', 'Cholesterol'];
    
    // Get latest vital sign for each type that user has recorded
    const latestVitalsMap: Record<string, VitalSign> = {};
    
    requiredTypes.forEach(type => {
      const filtered = vitalSigns.filter(vs => vs.type === type);
      if (filtered.length > 0) {
        // Sort by createdAt first (latest creation time), then by date
        const latest = filtered.sort((a, b) => {
          const aCreated = new Date(a.createdAt || a.date).getTime();
          const bCreated = new Date(b.createdAt || b.date).getTime();
          if (bCreated !== aCreated) return bCreated - aCreated;
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        })[0];
        latestVitalsMap[type] = latest;
      }
    });
    
    // Find vitals that need updating
    const missingVitals: string[] = [];
    const outdatedVitals: string[] = [];
    
    requiredTypes.forEach(type => {
      const latestVital = latestVitalsMap[type];
      
      if (!latestVital) {
        // Vital type has never been recorded
        missingVitals.push(type);
      } else {
        // Check if vital is from today
        const vitalDate = new Date(latestVital.date);
        vitalDate.setHours(0, 0, 0, 0);
        if (vitalDate.getTime() < today.getTime()) {
          outdatedVitals.push(type);
        }
      }
    });
    
    // Create alert message if any vitals need updating
    if (missingVitals.length > 0 || outdatedVitals.length > 0) {
      const needsAttention: string[] = [];
      
      if (missingVitals.length > 0) {
        needsAttention.push(...missingVitals);
      }
      
      if (outdatedVitals.length > 0) {
        needsAttention.push(...outdatedVitals);
      }
      
      const vitalsList = needsAttention.join(', ');
      
      if (missingVitals.length > 0 && outdatedVitals.length > 0) {
        // Both missing and outdated
        const missingList = missingVitals.join(', ');
        const outdatedList = outdatedVitals.join(', ');
        return { 
          hasVitals: true, 
          allOutdated: true, 
          message: `⚠️ Daily Reminder: Please update your vital signs!\n\nMissing: ${missingList}\nOutdated: ${outdatedList}\n\nPlease record all vital signs to keep your health data current.` 
        };
      } else if (missingVitals.length > 0) {
        // Only missing
        return { 
          hasVitals: false, 
          allOutdated: false, 
          message: `⚠️ Reminder: Please record your vital signs!\n\nMissing: ${vitalsList}\n\nPlease record all required vital signs to track your health.` 
        };
      } else {
        // Only outdated
        const lastDate = latestVitalsMap[outdatedVitals[0]]?.date 
          ? format(new Date(latestVitalsMap[outdatedVitals[0]].date), 'MMM dd, yyyy') 
          : 'unknown';
        return { 
          hasVitals: true, 
          allOutdated: true, 
          message: `⚠️ Daily Reminder: Your vital signs need updating!\n\nOutdated: ${vitalsList}\nLast recorded on: ${lastDate}\n\nPlease update these vital signs to keep your health data current.` 
        };
      }
    }
    
    // All vitals are present and up to date
    return { hasVitals: true, allOutdated: false, message: null };
  }, [vitalSigns]);

  useEffect(() => {
    const loadData = async () => {
      await fetchVitalSigns();
      await fetchAlerts();
    };
    loadData();
  }, []);

  // Show alert based on vitals status - runs after data is loaded (only once per page visit)
  useEffect(() => {
    // Wait for initial data load and only check once
    if (hasCheckedVitals) return;
    
    // Show alert if there's a message to display (either no vitals or outdated vitals)
    if (checkVitalsStatus.message) {
      const timer = setTimeout(() => {
        alert(checkVitalsStatus.message);
        setHasCheckedVitals(true);
      }, 800);
      
      return () => clearTimeout(timer);
    } else {
      // No message needed, mark as checked
      // This will trigger when vitalSigns.length > 0 AND message is null (all up to date)
      setHasCheckedVitals(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkVitalsStatus.message, vitalSigns.length]);

  const fetchAlerts = async () => {
    try {
      const response = await notificationsAPI.getAlerts({ unacknowledgedOnly: true, limit: 10 });
      setAlerts(response.data.alerts || []);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    }
  };

  useEffect(() => {
    fetchVitalSigns();
  }, [filterType, filterStartDate, filterEndDate]);

  const fetchVitalSigns = async () => {
    try {
      // Request more records to ensure we get all recent vitals (sorted by createdAt)
      const params: any = { limit: 1000 }; // Increase limit to get more data
      if (filterType) params.type = filterType;
      if (filterStartDate) params.startDate = filterStartDate;
      if (filterEndDate) params.endDate = filterEndDate;
      
      const response = await vitalSignsAPI.getVitalSigns(params);
      // Backend sorts by createdAt: -1, so the array is already in latest-first order
      setVitalSigns(response.data.vitalSigns || []);
    } catch (error) {
      console.error('Error fetching vital signs:', error);
    }
  };



  const validateForm = () => {
    if (formData.type === 'Blood Pressure') {
      if (!formData.systolic || !formData.diastolic) {
        alert('Systolic and diastolic values are required for blood pressure');
        return false;
      }
      if (formData.systolic < 70 || formData.systolic > 250) {
        alert('Systolic pressure should be between 70-250 mmHg');
        return false;
      }
      if (formData.diastolic < 40 || formData.diastolic > 150) {
        alert('Diastolic pressure should be between 40-150 mmHg');
        return false;
      }
    } else if (formData.type === 'Heart Rate') {
      if (formData.value < 40 || formData.value > 200) {
        alert('Heart rate should be between 40-200 bpm');
        return false;
      }
    } else if (formData.type === 'Weight') {
      if (formData.value < 20 || formData.value > 500) {
        alert('Weight should be between 20-500 kg');
        return false;
      }
    } else if (formData.type === 'Temperature') {
      if (!formData.unit) {
        formData.unit = '°F';
      }
      const temp = formData.value;
      if (formData.unit === '°C' || formData.unit === 'C') {
        if (temp < 34 || temp > 42) {
          alert('Temperature should be between 34-42°C');
          return false;
        }
      } else {
        if (temp < 93 || temp > 108) {
          alert('Temperature should be between 93-108°F');
          return false;
        }
      }
    } else if (formData.type === 'Blood Sugar') {
      if (formData.value < 50 || formData.value > 400) {
        alert('Blood sugar should be between 50-400 mg/dL');
        return false;
      }
    } else if (formData.type === 'Cholesterol') {
      if (formData.value < 100 || formData.value > 400) {
        alert('Cholesterol should be between 100-400 mg/dL');
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check for validation errors before submitting
    const errors = validateVitalSignValue(
      formData.type,
      formData.value,
      formData.systolic,
      formData.diastolic,
      formData.unit
    );
    
    const hasErrors = Object.values(errors).some(err => err && !err.includes('Warning'));
    if (hasErrors) {
      alert('Please fix the validation errors before submitting.');
      return;
    }
    
    if (!validateForm()) return;

    try {
      const data: any = {
        type: formData.type,
        date: formData.date,
        notes: formData.notes,
      };

      if (formData.type === 'Blood Pressure') {
        data.systolic = formData.systolic;
        data.diastolic = formData.diastolic;
        data.value = formData.systolic;
        data.unit = 'mmHg';
      } else {
        data.value = formData.value;
        if (formData.type === 'Temperature') {
          data.unit = formData.unit || '°F';
        } else if (formData.type === 'Heart Rate') {
          data.unit = 'bpm';
        } else if (formData.type === 'Weight') {
          data.unit = 'kg';
        } else if (formData.type === 'Blood Sugar') {
          data.unit = 'mg/dL';
        } else if (formData.type === 'Cholesterol') {
          data.unit = 'mg/dL';
        }
      }

      await vitalSignsAPI.recordVitalSign(data);
      
      setShowModal(false);
      setValidationErrors({});
      
      // Reset form with today's date after successful submission
      setFormData({
        type: 'Heart Rate',
        value: 0,
        systolic: 0,
        diastolic: 0,
        unit: '',
        notes: '',
        date: getTodayDate(),
      });
      
      // Immediately fetch fresh data from server to ensure latest data is shown
      await fetchVitalSigns();
      await fetchAlerts(); // Refresh alerts after recording vital sign
      // Reset check flag so it can check again after new data is loaded
      setHasCheckedVitals(false);
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to record vital sign');
    }
  };


  // Calculate latest vital signs using useMemo (by createdAt, not just date)
  const latestVitalSigns = useMemo(() => {
    const types = ['Blood Pressure', 'Heart Rate', 'Weight', 'Temperature', 'Blood Sugar', 'Cholesterol'];
    const latest: Record<string, VitalSign | undefined> = {};
    
    types.forEach(type => {
      const filtered = vitalSigns.filter(vs => vs.type === type);
      if (filtered.length > 0) {
        // Sort by createdAt first (latest creation time), then by date
        latest[type] = filtered.sort((a, b) => {
          const aCreated = new Date(a.createdAt || a.date).getTime();
          const bCreated = new Date(b.createdAt || b.date).getTime();
          if (bCreated !== aCreated) return bCreated - aCreated;
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        })[0];
      }
    });
    
    return latest;
  }, [vitalSigns]);


  const getVitalSignStatus = (vital: VitalSign | undefined) => {
    if (!vital) return { label: 'No Data', color: 'secondary' };
    if (vital.isAbnormal) return { label: 'Abnormal', color: 'danger' };
    return { label: 'Normal', color: 'success' };
  };

  const getVitalIcon = (type: string) => {
    switch (type) {
      case 'Blood Pressure':
        return <FaHeartbeat className="text-danger" />;
      case 'Heart Rate':
        return <FaHeartbeat className="text-danger" />;
      case 'Weight':
        return <FaWeight className="text-info" />;
      case 'Blood Sugar':
        return <FaTint className="text-warning" />;
      case 'Temperature':
        return <FaThermometerHalf className="text-warning" />;
      default:
        return <FaHeartbeat />;
    }
  };

  const bloodPressure = latestVitalSigns['Blood Pressure'];
  const heartRate = latestVitalSigns['Heart Rate'];
  const weight = latestVitalSigns['Weight'];
  const temperature = latestVitalSigns['Temperature'];
  const bloodSugar = latestVitalSigns['Blood Sugar'];
  const cholesterol = latestVitalSigns['Cholesterol'];

  // Filter and ensure the data is sorted by createdAt (latest first)
  // Backend already sorts by createdAt, but we ensure client-side sorting as well
  const filteredVitalSigns = vitalSigns
    .filter(vs => {
      if (filterType && vs.type !== filterType) return false;
      if (filterStartDate && new Date(vs.date) < new Date(filterStartDate)) return false;
      if (filterEndDate && new Date(vs.date) > new Date(filterEndDate)) return false;
      return true;
    })
    .sort((a, b) => {
      // Sort by createdAt (latest first), then by date, then by _id for consistency
      const aCreated = new Date(a.createdAt || a.date).getTime();
      const bCreated = new Date(b.createdAt || b.date).getTime();
      if (bCreated !== aCreated) return bCreated - aCreated;
      
      const aDate = new Date(a.date).getTime();
      const bDate = new Date(b.date).getTime();
      if (bDate !== aDate) return bDate - aDate;
      
      return (b._id || '').localeCompare(a._id || '');
    });

  const [selectedChartType, setSelectedChartType] = useState<string>('Heart Rate');

  // Generate chart data for selected vital sign type
  // Data is sorted by createdAt DESC (latest first), so we take first 10 (latest) then reverse for chronological order
  const getChartData = (type: string) => {
    if (type === 'Blood Pressure') {
      // Filter by type, take latest 10, then reverse for chronological order (oldest to newest)
      return filteredVitalSigns
        .filter(vs => vs.type === 'Blood Pressure')
        .slice(0, 10) // Take latest 10 (first 10 since sorted DESC)
        .reverse() // Reverse for chronological order (oldest to newest for chart)
        .map(vs => ({
          name: format(new Date(vs.date), 'MMM dd'),
          systolic: vs.systolic || 0,
          diastolic: vs.diastolic || 0,
        }));
    }
    // Filter by type, take latest 10, then reverse for chronological order
    return filteredVitalSigns
      .filter(vs => vs.type === type)
      .slice(0, 10) // Take latest 10 (first 10 since sorted DESC)
      .reverse() // Reverse for chronological order (oldest to newest for chart)
      .map(vs => ({
        name: format(new Date(vs.date), 'MMM dd'),
        value: vs.value,
      }));
  };

  const chartData = getChartData(selectedChartType);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Vital Signs Overview</h2>
        <div>
          <button className="btn btn-primary me-2" onClick={() => {
            // Reset form to default values with today's date when opening modal
            setFormData({
              type: 'Heart Rate',
              value: 0,
              systolic: 0,
              diastolic: 0,
              unit: '',
              notes: '',
              date: getTodayDate(), // Always set to today's date
            });
            setValidationErrors({});
            setShowModal(true);
          }}>
            <FaPlus className="me-2" />
            Manual Entry
          </button>
          <button 
            className="btn btn-outline-secondary" 
            onClick={() => alert('Data import feature coming soon! You can import CSV files with columns: type, value, date, notes')}
            title="Import data from CSV file"
          >
            Import Data
          </button>
        </div>
      </div>

      {/* Filter active alerts to only show those for currently abnormal readings - latest only */}
      {(() => {
        // Check if any latest vital signs are abnormal
        const hasCurrentAbnormal = Object.values(latestVitalSigns).some(
          vital => vital && vital.isAbnormal
        );
        
        // Filter alerts to only show the LATEST one for each vital sign type that matches currently abnormal latest vitals
        const activeAlerts: Alert[] = [];
        const processedTypes = new Set<string>();
        
        alerts.forEach(alert => {
          const latest = latestVitalSigns[alert.vitalSignType];
          
          // Only process if this vital sign type's latest reading is abnormal
          if (latest && latest.isAbnormal && latest.type === alert.vitalSignType) {
            // Check if alert's vital sign ID matches the latest abnormal vital sign ID
            const alertVitalSignId = typeof alert.vitalSign === 'string' 
              ? alert.vitalSign 
              : (alert.vitalSign as any)?._id || alert.vitalSign;
            
            // Only show alert if it matches the latest abnormal reading for this type
            if (latest._id === alertVitalSignId) {
              // Only add if we haven't processed this type yet (to ensure only one per type)
              if (!processedTypes.has(alert.vitalSignType)) {
                activeAlerts.push(alert);
                processedTypes.add(alert.vitalSignType);
              }
            }
          }
        });

        // Show green message if no current abnormal readings
        if (vitalSigns.length > 0 && !hasCurrentAbnormal) {
          return (
            <div className="alert alert-success mb-4">
              <FaCheck className="me-2" />
              <strong>All Normal!</strong> All your latest vital sign readings are within normal ranges. Keep up the good work!
            </div>
          );
        }

        // Show active alerts only for currently abnormal readings (latest only)
        if (activeAlerts.length > 0) {
          return (
            <div className="card mb-4 border-danger">
              <div className="card-header bg-danger text-white d-flex justify-content-between align-items-center">
                <h5 className="mb-0">
                  <FaExclamationTriangle className="me-2" />
                  Active Health Alerts ({activeAlerts.length})
                </h5>
              </div>
              <div className="card-body">
                {activeAlerts.map((alert) => (
                  <div
                    key={alert._id}
                    className={`alert alert-${
                      alert.severity === 'Critical' ? 'danger' :
                      alert.severity === 'High' ? 'warning' :
                      alert.severity === 'Medium' ? 'info' : 'secondary'
                    } d-flex justify-content-between align-items-start mb-2`}
                  >
                    <div className="flex-grow-1">
                      <h6 className="mb-1">
                        <strong>{alert.vitalSignType} Alert</strong>
                        <span className={`badge bg-${
                          alert.severity === 'Critical' ? 'danger' :
                          alert.severity === 'High' ? 'warning' :
                          'secondary'
                        } ms-2`}>
                          {alert.severity}
                        </span>
                      </h6>
                      <p className="mb-1">{alert.message}</p>
                      <small className="text-muted">
                        Recorded: {format(new Date(alert.createdAt), 'MMM dd, yyyy HH:mm')}
                      </small>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        }

        return null;
      })()}


      {/* Filter Section */}
      <div className="card mb-4">
        <div className="card-body">
          <h6 className="mb-3">Filter Vital Signs</h6>
          <div className="row">
            <div className="col-md-4 mb-3">
              <label className="form-label">Type</label>
              <select
                className="form-select"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                <option value="">All Types</option>
                <option value="Blood Pressure">Blood Pressure</option>
                <option value="Heart Rate">Heart Rate</option>
                <option value="Weight">Weight</option>
                <option value="Temperature">Temperature</option>
                <option value="Blood Sugar">Blood Sugar</option>
              </select>
            </div>
            <div className="col-md-4 mb-3">
              <label className="form-label">Start Date</label>
              <input
                type="date"
                className="form-control"
                value={filterStartDate}
                onChange={(e) => setFilterStartDate(e.target.value)}
              />
            </div>
            <div className="col-md-4 mb-3">
              <label className="form-label">End Date</label>
              <input
                type="date"
                className="form-control"
                value={filterEndDate}
                onChange={(e) => setFilterEndDate(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Vital Signs Cards */}
      <div className="row mb-4">
        <div className="col-md-4 mb-3">
          <div className="card">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <h5>Blood Pressure</h5>
                {getVitalIcon('Blood Pressure')}
              </div>
              <p className="text-muted small mb-2">Last recorded value</p>
              <h3 className="mb-2">
                {bloodPressure
                  ? `${bloodPressure.systolic || ''}/${bloodPressure.diastolic || ''} ${bloodPressure.unit}`
                  : '-- / -- mmHg'}
              </h3>
              <span className={`badge bg-${getVitalSignStatus(bloodPressure).color}`}>
                {getVitalSignStatus(bloodPressure).label}
              </span>
            </div>
          </div>
        </div>

        <div className="col-md-4 mb-3">
          <div className="card">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <h5>Heart Rate</h5>
                {getVitalIcon('Heart Rate')}
              </div>
              <p className="text-muted small mb-2">Last recorded value</p>
              <h3 className="mb-2">{heartRate ? `${heartRate.value} ${heartRate.unit}` : '-- bpm'}</h3>
              <span className={`badge bg-${getVitalSignStatus(heartRate).color}`}>
                {getVitalSignStatus(heartRate).label}
              </span>
            </div>
          </div>
        </div>

        <div className="col-md-4 mb-3">
          <div className="card">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <h5>Weight</h5>
                {getVitalIcon('Weight')}
              </div>
              <p className="text-muted small mb-2">Last recorded value</p>
              <h3 className="mb-2">{weight ? `${weight.value} ${weight.unit}` : '-- kg'}</h3>
              <span className={`badge bg-${getVitalSignStatus(weight).color}`}>
                {getVitalSignStatus(weight).label}
              </span>
            </div>
          </div>
        </div>

        <div className="col-md-4 mb-3">
          <div className="card">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <h5>Temperature</h5>
                {getVitalIcon('Temperature')}
              </div>
              <p className="text-muted small mb-2">Last recorded value</p>
              <h3 className="mb-2">{temperature ? `${temperature.value} ${temperature.unit}` : '-- °F'}</h3>
              <span className={`badge bg-${getVitalSignStatus(temperature).color}`}>
                {getVitalSignStatus(temperature).label}
              </span>
            </div>
          </div>
        </div>

        <div className="col-md-4 mb-3">
          <div className="card">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <h5>Blood Glucose</h5>
                {getVitalIcon('Blood Sugar')}
              </div>
              <p className="text-muted small mb-2">Last recorded value</p>
              <h3 className="mb-2">{bloodSugar ? `${bloodSugar.value} ${bloodSugar.unit}` : '-- mg/dL'}</h3>
              <span className={`badge bg-${getVitalSignStatus(bloodSugar).color}`}>
                {getVitalSignStatus(bloodSugar).label}
              </span>
            </div>
          </div>
        </div>

        <div className="col-md-4 mb-3">
          <div className="card">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <h5>Cholesterol</h5>
                <FaTint className="text-danger" />
              </div>
              <p className="text-muted small mb-2">Last recorded value</p>
              <h3 className="mb-2">{cholesterol ? `${cholesterol.value} ${cholesterol.unit}` : '-- mg/dL'}</h3>
              <span className={`badge bg-${getVitalSignStatus(cholesterol).color}`}>
                {getVitalSignStatus(cholesterol).label}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="card mb-4">
        <div className="card-header d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Vital Signs Trends & Visualization</h5>
          <div>
            <select
              className="form-select form-select-sm"
              value={selectedChartType}
              onChange={(e) => setSelectedChartType(e.target.value)}
              style={{ width: '200px' }}
            >
              <option value="Blood Pressure">Blood Pressure</option>
              <option value="Heart Rate">Heart Rate</option>
              <option value="Weight">Weight</option>
              <option value="Blood Sugar">Blood Sugar</option>
              <option value="Cholesterol">Cholesterol</option>
              <option value="Temperature">Temperature</option>
            </select>
          </div>
        </div>
        <div className="card-body">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              {selectedChartType === 'Blood Pressure' ? (
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="systolic" 
                    stroke="#dc3545" 
                    strokeWidth={2} 
                    name="Systolic (mmHg)"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="diastolic" 
                    stroke="#007bff" 
                    strokeWidth={2} 
                    name="Diastolic (mmHg)"
                  />
                </LineChart>
              ) : (
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    stroke={
                      selectedChartType === 'Heart Rate' ? '#dc3545' :
                      selectedChartType === 'Weight' ? '#17a2b8' :
                      selectedChartType === 'Blood Sugar' ? '#ffc107' :
                      selectedChartType === 'Cholesterol' ? '#6f42c1' :
                      '#fd7e14'
                    } 
                    strokeWidth={2} 
                    name={`${selectedChartType} ${
                      selectedChartType === 'Heart Rate' ? '(bpm)' :
                      selectedChartType === 'Weight' ? '(kg)' :
                      selectedChartType === 'Blood Sugar' ? '(mg/dL)' :
                      selectedChartType === 'Cholesterol' ? '(mg/dL)' :
                      '(°F)'
                    }`}
                  />
                </LineChart>
              )}
            </ResponsiveContainer>
          ) : (
            <div className="text-center py-5">
              <p className="text-muted">No {selectedChartType} data available for the selected date range</p>
              <small className="text-muted">Record some {selectedChartType} readings to see the trend chart</small>
            </div>
          )}
        </div>
      </div>

      {/* All Vital Signs Overview Table */}
      <div className="card mb-4">
        <div className="card-header">
          <h5 className="mb-0">All Vital Signs Data Table</h5>
        </div>
        <div className="card-body">
          {filteredVitalSigns.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Value</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredVitalSigns.slice(0, 20).map((vital) => (
                    <tr 
                      key={vital._id}
                      className={vital.isAbnormal ? 'table-warning' : ''}
                    >
                      <td>
                        <strong>{vital.type}</strong>
                      </td>
                      <td>
                        {vital.type === 'Blood Pressure'
                          ? `${vital.systolic || ''}/${vital.diastolic || ''} ${vital.unit}`
                          : `${vital.value} ${vital.unit}`}
                      </td>
                      <td>{format(new Date(vital.date), 'MMM dd, yyyy')}</td>
                      <td>
                        <span className={`badge bg-${vital.isAbnormal ? 'danger' : 'success'}`}>
                          {vital.isAbnormal ? 'Abnormal' : 'Normal'}
                        </span>
                      </td>
                      <td>
                        <small className="text-muted">{vital.notes || '-'}</small>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredVitalSigns.length > 20 && (
                <div className="text-center mt-3">
                  <small className="text-muted">Showing latest 20 of {filteredVitalSigns.length} records</small>
                </div>
              )}
            </div>
          ) : (
            <p className="text-muted">No vital signs recorded for the selected filters. Start tracking your health metrics!</p>
          )}
        </div>
      </div>

      {/* Entry Modal */}
      {showModal && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Record Vital Sign</h5>
                <button type="button" className="btn-close" onClick={() => {
                  // Reset form when closing modal
                  setFormData({
                    type: 'Heart Rate',
                    value: 0,
                    systolic: 0,
                    diastolic: 0,
                    unit: '',
                    notes: '',
                    date: getTodayDate(),
                  });
                  setValidationErrors({});
                  setShowModal(false);
                }} />
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Vital Sign Type</label>
                    <select
                      className="form-select"
                      value={formData.type}
                      onChange={(e) => {
                        setFormData({ ...formData, type: e.target.value as typeof formData.type });
                        // Clear validation errors when type changes
                        setValidationErrors({});
                      }}
                      required
                    >
                      <option value="Blood Pressure">Blood Pressure</option>
                      <option value="Heart Rate">Heart Rate</option>
                      <option value="Weight">Weight</option>
                      <option value="Blood Sugar">Blood Sugar</option>
                      <option value="Cholesterol">Cholesterol</option>
                      <option value="Temperature">Temperature</option>
                    </select>
                  </div>
                  {formData.type === 'Blood Pressure' ? (
                    <>
                      <div className="mb-3">
                        <label className="form-label">Systolic (mmHg)</label>
                        <input
                          type="number"
                          className={`form-control ${validationErrors.systolic ? 'is-invalid' : formData.systolic && !validationErrors.systolic ? 'is-valid' : ''}`}
                          value={formData.systolic || ''}
                          onChange={(e) => {
                            const val = parseInt(e.target.value) || 0;
                            setFormData({ ...formData, systolic: val });
                            validateVitalSignValue('Blood Pressure', 0, val, formData.diastolic);
                          }}
                          required
                          min="70"
                          max="250"
                        />
                        {validationErrors.systolic && (
                          <div className={`invalid-feedback ${validationErrors.systolic.includes('Warning') ? 'text-warning' : ''}`}>
                            {validationErrors.systolic}
                          </div>
                        )}
                        <div className="form-text">Normal: 90-120 mmHg</div>
                      </div>
                      <div className="mb-3">
                        <label className="form-label">Diastolic (mmHg)</label>
                        <input
                          type="number"
                          className={`form-control ${validationErrors.diastolic ? 'is-invalid' : formData.diastolic && !validationErrors.diastolic ? 'is-valid' : ''}`}
                          value={formData.diastolic || ''}
                          onChange={(e) => {
                            const val = parseInt(e.target.value) || 0;
                            setFormData({ ...formData, diastolic: val });
                            validateVitalSignValue('Blood Pressure', 0, formData.systolic, val);
                          }}
                          required
                          min="40"
                          max="150"
                        />
                        {validationErrors.diastolic && (
                          <div className={`invalid-feedback ${validationErrors.diastolic.includes('Warning') ? 'text-warning' : ''}`}>
                            {validationErrors.diastolic}
                          </div>
                        )}
                        <div className="form-text">Normal: 60-80 mmHg</div>
                      </div>
                    </>
                  ) : (
                    <div className="mb-3">
                      <label className="form-label">Value</label>
                      <input
                        type="number"
                        className={`form-control ${validationErrors.value ? 'is-invalid' : formData.value && !validationErrors.value ? 'is-valid' : ''}`}
                        value={formData.value || ''}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value) || 0;
                          setFormData({ ...formData, value: val });
                          if (formData.type === 'Temperature') {
                            validateVitalSignValue(formData.type, val, undefined, undefined, formData.unit);
                          } else {
                            validateVitalSignValue(formData.type, val);
                          }
                        }}
                        required
                        min="0"
                        step="0.1"
                      />
                      {validationErrors.value && (
                        <div className={`invalid-feedback ${validationErrors.value.includes('Warning') ? 'text-warning' : ''}`}>
                          {validationErrors.value}
                        </div>
                      )}
                      {formData.type === 'Heart Rate' && (
                        <div className="form-text">Normal range: 50-120 bpm for adults</div>
                      )}
                      {formData.type === 'Blood Sugar' && (
                        <div className="form-text">Normal range: 70-140 mg/dL</div>
                      )}
                      {formData.type === 'Cholesterol' && (
                        <div className="form-text">Normal: Below 200 mg/dL</div>
                      )}
                      {formData.type === 'Temperature' && (
                        <div className="form-text">Normal range: 97-99°F (36.1-37.2°C)</div>
                      )}
                      {formData.type === 'Temperature' && (
                        <div className="mt-2">
                          <label className="form-label">Unit</label>
                          <select
                            className="form-select"
                            value={formData.unit || '°F'}
                            onChange={(e) => {
                              const newUnit = e.target.value;
                              setFormData({ ...formData, unit: newUnit });
                              // Re-validate with new unit if value exists
                              if (formData.value && formData.value > 0) {
                                validateVitalSignValue(formData.type, formData.value, undefined, undefined, newUnit);
                              }
                            }}
                          >
                            <option value="°F">Fahrenheit (°F)</option>
                            <option value="°C">Celsius (°C)</option>
                          </select>
                          <div className="form-text">
                            {formData.unit === '°C' || !formData.unit || formData.unit === '°F' 
                              ? `Acceptable: ${formData.unit === '°C' ? '34-42°C' : '93-108°F'}` 
                              : 'Acceptable: 93-108°F'}
                          </div>
                        </div>
                      )}
                      {formData.type === 'Cholesterol' && (
                        <div className="alert alert-info mt-2">
                          <small>Cholesterol is measured in mg/dL. Normal levels are below 200 mg/dL.</small>
                        </div>
                      )}
                    </div>
                  )}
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
                      value={formData.date || ''}
                      onChange={(e) => {
                        setFormData({ ...formData, date: e.target.value });
                      }}
                      required
                      max={getTodayDate()}
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => {
                    // Reset form when canceling
                    setFormData({
                      type: 'Heart Rate',
                      value: 0,
                      systolic: 0,
                      diastolic: 0,
                      unit: '',
                      notes: '',
                      date: getTodayDate(),
                    });
                    setValidationErrors({});
                    setShowModal(false);
                  }}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Record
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

export default Vitals;
