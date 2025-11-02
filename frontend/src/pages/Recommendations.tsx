import { useEffect, useState } from 'react';
import { recommendationsAPI } from '../services/api';
import { HealthRecommendation } from '../types';
import { FaLightbulb, FaCheck, FaTimes, FaExternalLinkAlt } from 'react-icons/fa';

const Recommendations = () => {
  const [recommendations, setRecommendations] = useState<HealthRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('Active');

  useEffect(() => {
    fetchRecommendations();
  }, [category, statusFilter]);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const params: any = { limit: 100 };
      if (category !== 'All') params.category = category;
      if (statusFilter !== 'All') params.status = statusFilter;
      const response = await recommendationsAPI.get(params);
      setRecommendations(response.data.recommendations || []);
    } catch (error) {
      console.error('Error fetching recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    try {
      await recommendationsAPI.generate();
      fetchRecommendations();
      alert('New recommendations generated!');
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to generate recommendations');
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await recommendationsAPI.update(id, status);
      fetchRecommendations();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to update recommendation');
    }
  };

  const categories = ['All', 'Nutrition', 'Exercise', 'Lifestyle', 'Medical', 'Wellness'];
  
  // Calculate stats from all recommendations, not just filtered ones
  const [allRecommendations, setAllRecommendations] = useState<HealthRecommendation[]>([]);
  
  useEffect(() => {
    // Fetch all recommendations for stats
    const fetchAll = async () => {
      try {
        const response = await recommendationsAPI.get({ limit: 1000 });
        setAllRecommendations(response.data.recommendations || []);
      } catch (error) {
        console.error('Error fetching all recommendations:', error);
      }
    };
    fetchAll();
  }, []);
  
  const completedCount = allRecommendations.filter(r => r.status === 'Completed').length;
  const totalCount = allRecommendations.length;
  const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '400px' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>Personalized Health Recommendations</h2>
          <p className="text-muted">Discover personalized health tips tailored to your profile, vitals, and goals (showing 10-15 recommendations).</p>
        </div>
        <button className="btn btn-primary" onClick={handleGenerate}>
          <FaLightbulb className="me-2" />
          Generate Recommendations
        </button>
      </div>

      {/* Progress Card */}
      <div className="card mb-4 bg-primary text-white">
        <div className="card-body">
          <h5 className="card-title">Your Recommendation Progress</h5>
          <p className="mb-2">
            You've completed {completedCount} out of {totalCount} recommendations. Keep up the great work!
          </p>
          <div className="d-flex justify-content-between align-items-center">
            <div className="progress flex-grow-1 me-3" style={{ height: '20px' }}>
              <div
                className="progress-bar bg-light"
                role="progressbar"
                style={{ width: `${progress}%` }}
              >
                {progress}%
              </div>
            </div>
            <strong>{progress}% Completed</strong>
          </div>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="mb-3">
        <label className="form-label fw-bold mb-2">Filter by Status:</label>
        <div className="btn-group flex-wrap" role="group">
          <button
            type="button"
            className={`btn btn-sm ${statusFilter === 'All' ? 'btn-primary' : 'btn-outline-primary'}`}
            onClick={() => setStatusFilter('All')}
          >
            All
          </button>
          <button
            type="button"
            className={`btn btn-sm ${statusFilter === 'Active' ? 'btn-primary' : 'btn-outline-primary'}`}
            onClick={() => setStatusFilter('Active')}
          >
            Active
          </button>
          <button
            type="button"
            className={`btn btn-sm ${statusFilter === 'Completed' ? 'btn-primary' : 'btn-outline-primary'}`}
            onClick={() => setStatusFilter('Completed')}
          >
            Completed
          </button>
          <button
            type="button"
            className={`btn btn-sm ${statusFilter === 'Ignored' ? 'btn-primary' : 'btn-outline-primary'}`}
            onClick={() => setStatusFilter('Ignored')}
          >
            Ignored
          </button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="mb-4">
        <label className="form-label fw-bold">Filter by Category:</label>
        <div className="btn-group flex-wrap" role="group">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`btn btn-sm ${category === cat ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Recommendations Grid */}
      {recommendations.length > 0 ? (
        <div className="row">
          {recommendations.map((rec) => (
            <div key={rec._id} className="col-md-4 mb-4">
              <div className="card h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <span className={`badge bg-${
                      rec.category === 'Nutrition' ? 'warning' :
                      rec.category === 'Exercise' ? 'primary' :
                      rec.category === 'Medical' ? 'danger' :
                      'info'
                    }`}>
                      {rec.category}
                    </span>
                    <span className={`badge bg-${
                      rec.priority === 'High' ? 'danger' :
                      rec.priority === 'Medium' ? 'warning' :
                      'secondary'
                    }`}>
                      {rec.priority}
                    </span>
                  </div>
                  <h5 className="card-title">{rec.title}</h5>
                  <p className="card-text text-muted">{rec.description}</p>
                  {rec.actionableSteps && rec.actionableSteps.length > 0 && (
                    <div className="mb-3">
                      <strong>Action Steps:</strong>
                      <ol className="small mt-2">
                        {rec.actionableSteps.map((step, index) => (
                          <li key={index} className="mb-1">{step.step || step}</li>
                        ))}
                      </ol>
                    </div>
                  )}
                  {rec.externalLinks && rec.externalLinks.length > 0 && (
                    <div className="mb-3">
                      <strong className="d-block mb-2">External Resources:</strong>
                      {rec.externalLinks.map((link, index) => (
                        <a
                          key={index}
                          href={link.url || link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-sm btn-outline-info d-inline-flex align-items-center me-2 mb-2"
                        >
                          <FaExternalLinkAlt className="me-1" />
                          {typeof link === 'string' ? 'Learn more' : (link.description || 'Learn more')}
                        </a>
                      ))}
                    </div>
                  )}
                  <div className="d-flex gap-2 mt-auto">
                    {rec.status === 'Active' && (
                      <>
                        <button
                          className="btn btn-sm btn-success flex-fill"
                          onClick={() => handleStatusChange(rec._id, 'Completed')}
                        >
                          <FaCheck className="me-1" />
                          Mark Done
                        </button>
                        <button
                          className="btn btn-sm btn-outline-secondary flex-fill"
                          onClick={() => handleStatusChange(rec._id, 'Ignored')}
                        >
                          <FaTimes className="me-1" />
                          Ignore
                        </button>
                      </>
                    )}
                    {rec.status === 'Completed' && (
                      <button
                        className="btn btn-sm btn-outline-success flex-fill"
                        onClick={() => handleStatusChange(rec._id, 'Active')}
                      >
                        Re-activate
                      </button>
                    )}
                    {rec.status === 'Ignored' && (
                      <button
                        className="btn btn-sm btn-outline-primary flex-fill"
                        onClick={() => handleStatusChange(rec._id, 'Active')}
                      >
                        Re-activate
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="alert alert-info">
          <FaLightbulb className="me-2" />
          No recommendations available. Click "Generate Recommendations" to get personalized health tips!
        </div>
      )}
    </div>
  );
};

export default Recommendations;

