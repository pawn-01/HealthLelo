import { useEffect, useState, useRef } from 'react';
import { providersAPI, appointmentsAPI } from '../services/api';
import { HealthcareProvider, Appointment } from '../types';
import { FaUserMd, FaComment, FaCalendar, FaPaperPlane, FaSearch, FaVideo, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek } from 'date-fns';

interface Message {
  _id: string;
  sender: 'user' | 'provider';
  subject?: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

const Providers = () => {
  const [providers, setProviders] = useState<HealthcareProvider[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedProvider, setSelectedProvider] = useState<HealthcareProvider | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [loadingMessages, setLoadingMessages] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [showCalendar, setShowCalendar] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  
  const [appointmentData, setAppointmentData] = useState({
    providerId: '',
    type: 'Consultation' as const,
    scheduledDate: '',
    duration: 30,
    notes: '',
  });

  useEffect(() => {
    fetchProviders();
    fetchAppointments();
  }, []);

  useEffect(() => {
    if (selectedProvider) {
      fetchMessages(selectedProvider._id);
    }
  }, [selectedProvider]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages]);

  const fetchProviders = async () => {
    try {
      const response = await providersAPI.get({ limit: 50 });
      setProviders(response.data.providers || []);
    } catch (error) {
      console.error('Error fetching providers:', error);
    }
  };

  const fetchAppointments = async () => {
    try {
      const response = await appointmentsAPI.get({ limit: 50 });
      setAppointments(response.data.appointments || []);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    }
  };

  const fetchMessages = async (providerId: string) => {
    try {
      setLoadingMessages(true);
      const response = await providersAPI.getMessages(providerId);
      setMessages(response.data.messages || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
      setMessages([]);
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleScheduleAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await appointmentsAPI.create(appointmentData);
      setShowAppointmentModal(false);
      setAppointmentData({
        providerId: '',
        type: 'Consultation',
        scheduledDate: '',
        duration: 30,
        notes: '',
      });
      fetchAppointments();
      alert('Appointment scheduled successfully!');
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to schedule appointment');
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProvider || !newMessage.trim()) return;

    try {
      // Send message directly to provider
      await providersAPI.sendMessage(selectedProvider._id, {
        message: newMessage.trim()
      });

      setNewMessage('');
      await fetchMessages(selectedProvider._id);
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to send message');
    }
  };

  const handleSelectProvider = (provider: HealthcareProvider) => {
    setSelectedProvider(provider);
  };

  const filteredProviders = providers.filter(
    (provider) =>
      provider.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      provider.specialty?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const upcomingAppointments = appointments
    .filter((apt) => new Date(apt.scheduledDate) >= new Date() && apt.status !== 'Cancelled')
    .sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime());

  return (
    <div>
      <h2 className="mb-4">Healthcare Provider Connection</h2>
      <p className="text-muted mb-4">Manage your health team and data sharing with ease.</p>

      <div className="row g-0">
        {/* Provider Directory & Conversations */}
        <div className="col-md-4 mb-4">
          <div className="card h-100 me-2">
            <div className="card-header">
              <h5 className="mb-0">Providers & Conversations</h5>
            </div>
            <div className="card-body p-0">
              {/* Search */}
              <div className="p-3 border-bottom">
                <div className="input-group">
                  <span className="input-group-text">
                    <FaSearch />
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search providers..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              {/* Providers List */}
              <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
                {filteredProviders.length > 0 ? (
                  <div className="list-group list-group-flush">
                    {filteredProviders.map((provider) => (
                      <div
                        key={provider._id}
                        className={`list-group-item list-group-item-action ${
                          selectedProvider?._id === provider._id ? 'active' : ''
                        }`}
                        onClick={() => handleSelectProvider(provider)}
                        style={{ cursor: 'pointer' }}
                      >
                        <div className="d-flex align-items-start">
                          <div
                            className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-3"
                            style={{ width: '45px', height: '45px', flexShrink: 0 }}
                          >
                            <FaUserMd />
                          </div>
                          <div className="flex-grow-1">
                            <h6 className="mb-1">{provider.name}</h6>
                            <span className="badge bg-secondary me-2">{provider.specialty || provider.type}</span>
                            <div className="mt-1">
                              <small className="text-muted">
                                ⭐ {provider.rating.toFixed(1)} ({provider.reviewCount} reviews)
                              </small>
                            </div>
                            {provider.availability && (
                              <small className="text-muted d-block">
                                Available: {provider.availability.days?.join(', ')}
                              </small>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 text-center text-muted">
                    <p>No providers found</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Chat Interface */}
        <div className="col-md-5 mb-4">
          <div className="card h-100 d-flex flex-column mx-2">
            <div className="card-header d-flex justify-content-between align-items-center">
              <div>
                <h5 className="mb-0">
                  {selectedProvider ? `Chat with ${selectedProvider.name}` : 'Select a Provider'}
                </h5>
                {selectedProvider && (
                  <small className="text-muted">{selectedProvider.specialty || selectedProvider.type}</small>
                )}
              </div>
              {selectedProvider && (
                <div>
                  <button
                    className="btn btn-sm btn-outline-primary me-2"
                    onClick={() => {
                      setAppointmentData({ ...appointmentData, providerId: selectedProvider._id });
                      setShowAppointmentModal(true);
                    }}
                  >
                    <FaCalendar className="me-1" />
                    Schedule
                  </button>
                  <button className="btn btn-sm btn-outline-success" title="Video Call">
                    <FaVideo />
                  </button>
                </div>
              )}
            </div>

            {selectedProvider ? (
              <>
                {/* Messages Area */}
                <div
                  className="card-body flex-grow-1"
                  style={{ 
                    maxHeight: '500px', 
                    overflowY: 'auto',
                    backgroundColor: '#f8f9fa',
                    padding: '15px'
                  }}
                >
                  {loadingMessages ? (
                    <div className="text-center py-5">
                      <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                      </div>
                    </div>
                  ) : messages.length > 0 ? (
                    <div>
                      {messages.map((msg) => (
                        <div
                          key={msg._id}
                          className={`mb-3 d-flex ${msg.sender === 'user' ? 'justify-content-end' : 'justify-content-start'}`}
                        >
                          <div
                            className={`p-3 rounded ${
                              msg.sender === 'user'
                                ? 'bg-primary text-white'
                                : 'bg-white border'
                            }`}
                            style={{ maxWidth: '75%' }}
                          >
                            {msg.sender === 'provider' && (
                              <div className="fw-bold mb-1" style={{ fontSize: '0.85rem' }}>
                                {selectedProvider.name}
                              </div>
                            )}
                            <div>{msg.message}</div>
                            <small className="d-block mt-1" style={{ fontSize: '0.7rem', opacity: 0.8 }}>
                              {format(new Date(msg.createdAt), 'MMM d, h:mm a')}
                            </small>
                          </div>
                        </div>
                      ))}
                      <div ref={messagesEndRef} />
                    </div>
                  ) : (
                    <div className="text-center py-5 text-muted">
                      <FaComment className="mb-3" style={{ fontSize: '3rem', opacity: 0.3 }} />
                      <p>No messages yet. Start the conversation!</p>
                    </div>
                  )}
                </div>

                {/* Message Input */}
                <div className="card-footer">
                  <form onSubmit={handleSendMessage}>
                    <div className="input-group">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Type your message..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && newMessage.trim()) {
                            e.preventDefault();
                            handleSendMessage(e as any);
                          }
                        }}
                      />
                      <button className="btn btn-primary" type="submit" disabled={!newMessage.trim()}>
                        <FaPaperPlane className="me-1" />
                        Send
                      </button>
                    </div>
                  </form>
                </div>
              </>
            ) : (
              <div className="card-body d-flex align-items-center justify-content-center" style={{ minHeight: '400px' }}>
                <div className="text-center text-muted">
                  <FaComment className="mb-3" style={{ fontSize: '4rem', opacity: 0.3 }} />
                  <p>Select a provider from the list to start chatting</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Appointments Calendar */}
        <div className="col-md-3 mb-4">
          <div className="card h-100 ms-2">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Appointments Calendar</h5>
              <button
                className="btn btn-sm btn-outline-secondary"
                onClick={() => setShowCalendar(!showCalendar)}
              >
                {showCalendar ? 'List View' : 'Calendar View'}
              </button>
            </div>
            <div className="card-body">
              {showCalendar ? (
                <CalendarView 
                  appointments={appointments}
                  currentMonth={currentMonth}
                  setCurrentMonth={setCurrentMonth}
                  onScheduleClick={() => {
                    if (providers.length > 0) {
                      setAppointmentData({ ...appointmentData, providerId: providers[0]._id });
                    }
                    setShowAppointmentModal(true);
                  }}
                />
              ) : (
                <ListView 
                  appointments={upcomingAppointments}
                  providers={providers}
                  onScheduleClick={() => {
                    if (providers.length > 0) {
                      setAppointmentData({ ...appointmentData, providerId: providers[0]._id });
                    }
                    setShowAppointmentModal(true);
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Data Sharing Controls */}
      <div className="card">
        <div className="card-header">
          <h5 className="mb-0">Data Sharing Controls</h5>
          <p className="text-muted small mb-0">Manage what health data is shared with your providers.</p>
        </div>
        <div className="card-body">
          <div className="form-check form-switch mb-3">
            <input className="form-check-input" type="checkbox" id="fitnessData" defaultChecked />
            <label className="form-check-label" htmlFor="fitnessData">
              <strong>Fitness Activity Data</strong>
              <br />
              <small className="text-muted">Share workout logs and progress.</small>
            </label>
          </div>
          <div className="form-check form-switch mb-3">
            <input className="form-check-input" type="checkbox" id="vitalSigns" />
            <label className="form-check-label" htmlFor="vitalSigns">
              <strong>Vital Signs Readings</strong>
              <br />
              <small className="text-muted">Includes heart rate, blood pressure, etc.</small>
            </label>
          </div>
          <div className="form-check form-switch mb-3">
            <input className="form-check-input" type="checkbox" id="medications" defaultChecked />
            <label className="form-check-label" htmlFor="medications">
              <strong>Medication History</strong>
              <br />
              <small className="text-muted">Current and past prescriptions.</small>
            </label>
          </div>
          <div className="form-check form-switch">
            <input className="form-check-input" type="checkbox" id="conditions" />
            <label className="form-check-label" htmlFor="conditions">
              <strong>Allergies and Conditions</strong>
              <br />
              <small className="text-muted">Known allergies and medical conditions.</small>
            </label>
          </div>
        </div>
      </div>

      {/* Appointment Modal */}
      {showAppointmentModal && (
        <div className="modal show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Schedule Appointment</h5>
                <button type="button" className="btn-close" onClick={() => setShowAppointmentModal(false)} />
              </div>
              <form onSubmit={handleScheduleAppointment}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Provider</label>
                    <select
                      className="form-select"
                      value={appointmentData.providerId}
                      onChange={(e) => setAppointmentData({ ...appointmentData, providerId: e.target.value })}
                      required
                    >
                      <option value="">Select provider</option>
                      {providers.map((p) => (
                        <option key={p._id} value={p._id}>
                          {p.name} - {p.specialty || p.type}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Appointment Type</label>
                    <select
                      className="form-select"
                      value={appointmentData.type}
                      onChange={(e) => setAppointmentData({ ...appointmentData, type: e.target.value as any })}
                      required
                    >
                      <option value="Consultation">Consultation</option>
                      <option value="Follow-up">Follow-up</option>
                      <option value="Check-up">Check-up</option>
                      <option value="Emergency">Emergency</option>
                      <option value="Video Chat">Video Chat</option>
                      <option value="Phone Call">Phone Call</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Date & Time</label>
                    <input
                      type="datetime-local"
                      className="form-control"
                      value={appointmentData.scheduledDate}
                      onChange={(e) => setAppointmentData({ ...appointmentData, scheduledDate: e.target.value })}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Duration (minutes)</label>
                    <input
                      type="number"
                      className="form-control"
                      value={appointmentData.duration}
                      onChange={(e) => setAppointmentData({ ...appointmentData, duration: parseInt(e.target.value) })}
                      min="5"
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Notes (optional)</label>
                    <textarea
                      className="form-control"
                      value={appointmentData.notes}
                      onChange={(e) => setAppointmentData({ ...appointmentData, notes: e.target.value })}
                      rows={3}
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowAppointmentModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Schedule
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

// Calendar View Component
const CalendarView = ({ 
  appointments, 
  currentMonth, 
  setCurrentMonth,
  onScheduleClick 
}: { 
  appointments: Appointment[]; 
  currentMonth: Date; 
  setCurrentMonth: (date: Date) => void;
  onScheduleClick: () => void;
}) => {
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);
  const days = eachDayOfInterval({ start: startDate, end: endDate });
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const getAppointmentsForDay = (day: Date) => {
    const dayAppointments = appointments.filter(apt => {
      const aptDate = new Date(apt.scheduledDate);
      return isSameDay(aptDate, day) && apt.status !== 'Cancelled';
    });
    // Sort appointments by time (earliest first)
    return dayAppointments.sort((a, b) => {
      const timeA = new Date(a.scheduledDate).getTime();
      const timeB = new Date(b.scheduledDate).getTime();
      return timeA - timeB;
    });
  };

  const getDayClass = (day: Date) => {
    const today = new Date();
    const dayAppointments = getAppointmentsForDay(day);
    const hasAppointments = dayAppointments.length > 0;
    
    if (isSameDay(day, today)) {
      return hasAppointments 
        ? 'bg-success text-white rounded' 
        : 'bg-primary text-white rounded';
    }
    if (!isSameMonth(day, currentMonth)) {
      return 'text-muted';
    }
    if (hasAppointments) {
      return 'bg-success text-white rounded';
    }
    return '';
  };

  return (
    <div>
      {/* Calendar Header */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <button
          className="btn btn-sm btn-outline-secondary"
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
        >
          <FaChevronLeft />
        </button>
        <h6 className="mb-0" style={{ minWidth: '150px', textAlign: 'center' }}>
          {format(currentMonth, 'MMMM yyyy')}
        </h6>
        <button
          className="btn btn-sm btn-outline-secondary"
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
        >
          <FaChevronRight />
        </button>
      </div>

      {/* Calendar Grid */}
      <div style={{ fontSize: '0.85rem' }}>
        {/* Week day headers */}
        <div className="d-flex mb-2" style={{ borderBottom: '2px solid #dee2e6' }}>
          {weekDays.map(day => (
            <div 
              key={day} 
              className="flex-fill text-center fw-bold py-2" 
              style={{ 
                fontSize: '0.75rem', 
                color: '#495057',
                backgroundColor: '#f8f9fa'
              }}
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar days */}
        <div className="d-flex flex-wrap border" style={{ borderColor: '#dee2e6 !important' }}>
          {days.map((day, idx) => {
            const dayAppointments = getAppointmentsForDay(day);
            const dayClass = getDayClass(day);
            const today = new Date();
            const isToday = isSameDay(day, today);
            const isCurrentMonth = isSameMonth(day, currentMonth);
            
            return (
              <div
                key={idx}
                className={`border-end border-bottom p-2 ${dayClass}`}
                style={{
                  width: '14.28%',
                  minHeight: '70px',
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'background-color 0.2s',
                  backgroundColor: !isCurrentMonth ? '#f8f9fa' : dayAppointments.length > 0 ? '#28a745' : 'white'
                }}
                onMouseEnter={(e) => {
                  if (isCurrentMonth && !isToday) {
                    e.currentTarget.style.backgroundColor = dayAppointments.length > 0 ? '#218838' : '#f8f9fa';
                  }
                }}
                onMouseLeave={(e) => {
                  if (isCurrentMonth && !isToday) {
                    e.currentTarget.style.backgroundColor = dayAppointments.length > 0 ? '#28a745' : 'white';
                  }
                }}
                title={
                  dayAppointments.length > 0 
                    ? dayAppointments.map(apt => 
                        `${format(new Date(apt.scheduledDate), 'h:mm a')} - ${
                          typeof apt.provider === 'object' ? apt.provider.name : 'Provider'
                        } - ${apt.type}`
                      ).join('\n')
                    : format(day, 'EEEE, MMMM d, yyyy')
                }
              >
                <div 
                  className={`fw-bold mb-1 ${
                    dayAppointments.length > 0 ? 'text-white' : isToday ? 'text-white' : isCurrentMonth ? 'text-dark' : 'text-muted'
                  }`}
                  style={{ fontSize: '0.85rem' }}
                >
                  {format(day, 'd')}
                </div>
                {dayAppointments.length > 0 && (
                  <div style={{ marginTop: '4px' }}>
                    {dayAppointments.length > 1 && (
                      <div 
                        className="text-center text-white fw-bold rounded" 
                        style={{ 
                          fontSize: '0.65rem', 
                          padding: '2px',
                          backgroundColor: 'rgba(255,255,255,0.15)'
                        }}
                      >
                        {dayAppointments.length} appointment{dayAppointments.length > 1 ? 's' : ''}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};

// List View Component
const ListView = ({ 
  appointments, 
  providers,
  onScheduleClick 
}: { 
  appointments: Appointment[]; 
  providers: HealthcareProvider[];
  onScheduleClick: () => void;
}) => {
  return (
    <>
      {appointments.length > 0 ? (
        <div>
          {appointments.slice(0, 5).map((apt) => (
            <div key={apt._id} className="mb-3 p-2 border rounded">
              <div className="d-flex justify-content-between align-items-start mb-1">
                <strong style={{ fontSize: '0.9rem' }}>
                  {typeof apt.provider === 'object' ? apt.provider.name : 'Provider'}
                </strong>
                <span className={`badge bg-${
                  apt.status === 'Confirmed' ? 'success' :
                  apt.status === 'Scheduled' ? 'primary' :
                  'secondary'
                }`} style={{ fontSize: '0.7rem' }}>
                  {apt.status}
                </span>
              </div>
              <div className="small text-muted mb-1">
                {format(new Date(apt.scheduledDate), 'MMM d, yyyy')}
              </div>
              <div className="small text-muted mb-1">
                {format(new Date(apt.scheduledDate), 'h:mm a')} - {apt.type}
              </div>
              {apt.notes && (
                <div className="small text-muted" style={{ fontSize: '0.75rem' }}>
                  {apt.notes.substring(0, 50)}...
                </div>
              )}
            </div>
          ))}
          <button
            className="btn btn-primary w-100 mt-3"
            onClick={onScheduleClick}
          >
            <FaCalendar className="me-2" />
            Schedule New
          </button>
        </div>
      ) : (
        <div className="text-center py-4">
          <FaCalendar className="mb-3" style={{ fontSize: '3rem', opacity: 0.3 }} />
          <p className="text-muted">No upcoming appointments</p>
          <button
            className="btn btn-primary btn-sm"
            onClick={onScheduleClick}
          >
            Schedule Appointment
          </button>
        </div>
      )}
    </>
  );
};

export default Providers;

