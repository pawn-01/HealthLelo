import { useEffect, useState } from 'react';
import { resourcesAPI } from '../services/api';
import { EducationalResource, ResourceRating, Discussion, SavedResource } from '../types';
import { FaBook, FaBookmark, FaStar, FaSearch, FaFilter, FaHeart, FaComment, FaTimes, FaEye } from 'react-icons/fa';
import { format } from 'date-fns';

const Resources = () => {
  const [resources, setResources] = useState<EducationalResource[]>([]);
  const [recommendedResources, setRecommendedResources] = useState<EducationalResource[]>([]);
  const [selectedResource, setSelectedResource] = useState<EducationalResource | null>(null);
  const [reviews, setReviews] = useState<ResourceRating[]>([]);
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [savedResources, setSavedResources] = useState<SavedResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [showRecommended, setShowRecommended] = useState(true);
  const [activeTab, setActiveTab] = useState<'browse' | 'saved' | 'recommended'>('browse');
  
  // Rating modal state
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [myRating, setMyRating] = useState<ResourceRating | null>(null);
  
  // Discussion modal state
  const [showDiscussionModal, setShowDiscussionModal] = useState(false);
  const [discussionContent, setDiscussionContent] = useState('');
  const [replyContent, setReplyContent] = useState<{ [key: string]: string }>({});
  const [isSaved, setIsSaved] = useState<{ [key: string]: boolean }>({});
  const [viewedResources, setViewedResources] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchResources();
    fetchRecommended();
    fetchSaved();
  }, [selectedType, selectedCategory]);

  useEffect(() => {
    if (selectedResource) {
      fetchResourceDetails();
      checkIfSaved();
      fetchMyRating();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedResource]);

  const fetchResources = async () => {
    try {
      setLoading(true);
      const params: any = { limit: 15 };
      if (selectedType !== 'All') params.type = selectedType;
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (searchQuery) params.search = searchQuery;

      const response = await resourcesAPI.get(params);
      setResources(response.data.resources || []);
    } catch (error) {
      console.error('Error fetching resources:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecommended = async () => {
    try {
      const response = await resourcesAPI.getRecommended();
      setRecommendedResources(response.data.resources || []);
    } catch (error) {
      console.error('Error fetching recommended resources:', error);
    }
  };

  const fetchSaved = async () => {
    try {
      const response = await resourcesAPI.getSaved();
      const saved = response.data.savedResources || [];
      setSavedResources(saved);
      const savedMap: { [key: string]: boolean } = {};
      saved.forEach((sr: SavedResource) => {
        if (sr.resource && typeof sr.resource === 'object') {
          savedMap[sr.resource._id] = true;
        }
      });
      setIsSaved(savedMap);
    } catch (error) {
      console.error('Error fetching saved resources:', error);
    }
  };

  const fetchResourceDetails = async () => {
    if (!selectedResource) return;
    try {
      const resourceId = selectedResource._id;
      
      // Only increment view count if this resource hasn't been viewed in this session
      if (!viewedResources.has(resourceId)) {
        const response = await resourcesAPI.getResource(resourceId);
        setSelectedResource(response.data.resource);
        setViewedResources(prev => new Set(prev).add(resourceId));
        
        // Update the view count in the resources list
        setResources(prevResources => 
          prevResources.map(r => 
            r._id === resourceId 
              ? { ...r, views: response.data.resource.views }
              : r
          )
        );
        
        // Update the view count in recommended resources list
        setRecommendedResources(prevResources => 
          prevResources.map(r => 
            r._id === resourceId 
              ? { ...r, views: response.data.resource.views }
              : r
          )
        );
        
        // Update the view count in saved resources list
        setSavedResources(prevSaved => 
          prevSaved.map(sr => {
            const resource = sr.resource && typeof sr.resource === 'object' ? sr.resource : null;
            if (resource && resource._id === resourceId) {
              return { ...sr, resource: { ...resource, views: response.data.resource.views } };
            }
            return sr;
          })
        );
      }
      
      // Always fetch reviews and discussions (they don't increment view count)
      await fetchReviews();
      await fetchDiscussions();
    } catch (error) {
      console.error('Error fetching resource details:', error);
    }
  };

  const fetchReviews = async () => {
    if (!selectedResource) return;
    try {
      const response = await resourcesAPI.getReviews(selectedResource._id, { limit: 10 });
      setReviews(response.data.reviews || []);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  const fetchDiscussions = async () => {
    if (!selectedResource) return;
    try {
      const response = await resourcesAPI.getDiscussions(selectedResource._id, { limit: 10 });
      setDiscussions(response.data.discussions || []);
    } catch (error) {
      console.error('Error fetching discussions:', error);
    }
  };

  const fetchMyRating = async () => {
    if (!selectedResource) return;
    try {
      const response = await resourcesAPI.getMyRating(selectedResource._id);
      if (response.data.rating) {
        setMyRating(response.data.rating);
        setRating(response.data.rating.rating);
        setReviewText(response.data.rating.review || '');
      } else {
        setMyRating(null);
        setRating(0);
        setReviewText('');
      }
    } catch (error) {
      console.error('Error fetching my rating:', error);
    }
  };

  const checkIfSaved = async () => {
    if (!selectedResource) return;
    setIsSaved(prev => ({ ...prev, [selectedResource._id]: savedResources.some(sr => 
      sr.resource && typeof sr.resource === 'object' && sr.resource._id === selectedResource._id
    )}));
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchResources();
  };

  const handleSave = async (resourceId: string) => {
    try {
      await resourcesAPI.save(resourceId);
      await fetchSaved();
      alert('Resource saved to your library!');
    } catch (error: any) {
      if (error.response?.status === 400) {
        alert('Resource already saved');
      } else {
        alert(error.response?.data?.error || 'Failed to save resource');
      }
    }
  };

  const handleRemoveSaved = async (resourceId: string) => {
    try {
      await resourcesAPI.removeSaved(resourceId);
      await fetchSaved();
      alert('Resource removed from your library!');
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to remove resource');
    }
  };

  const handleRate = async () => {
    if (!selectedResource || rating === 0) {
      alert('Please select a rating');
      return;
    }
    try {
      await resourcesAPI.rate(selectedResource._id, rating, reviewText);
      setShowRatingModal(false);
      await fetchResourceDetails();
      await fetchReviews();
      await fetchMyRating();
      alert('Rating submitted successfully!');
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to submit rating');
    }
  };

  const handleCreateDiscussion = async () => {
    if (!selectedResource || !discussionContent.trim()) {
      alert('Please enter discussion content');
      return;
    }
    try {
      await resourcesAPI.createDiscussion(selectedResource._id, discussionContent);
      setDiscussionContent('');
      setShowDiscussionModal(false);
      await fetchDiscussions();
      alert('Discussion posted successfully!');
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to post discussion');
    }
  };

  const handleReply = async (discussionId: string) => {
    if (!replyContent[discussionId]?.trim()) {
      alert('Please enter reply content');
      return;
    }
    try {
      await resourcesAPI.replyDiscussion(discussionId, replyContent[discussionId]);
      setReplyContent(prev => ({ ...prev, [discussionId]: '' }));
      await fetchDiscussions();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to post reply');
    }
  };

  const handleLike = async (discussionId: string) => {
    try {
      await resourcesAPI.likeDiscussion(discussionId);
      await fetchDiscussions();
    } catch (error: any) {
      console.error('Error liking discussion:', error);
    }
  };

  const types = ['All', 'Article', 'Video', 'Podcast', 'Infographic', 'E-book'];
  const categories = ['All', 'Nutrition', 'Exercise', 'Mental Health', 'Chronic Disease', 'Prevention', 'Wellness', 'Medical', 'General'];

  if (loading && resources.length === 0) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '400px' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  const ResourceCard = ({ resource }: { resource: EducationalResource }) => {
    const saved = isSaved[resource._id] || false;

    return (
      <div className="col-md-4 mb-4">
        <div className="card h-100">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-start mb-2">
              <span
                className={`badge bg-${
                  resource.category === 'Nutrition' ? 'warning' :
                  resource.category === 'Exercise' ? 'primary' :
                  resource.category === 'Medical' ? 'danger' :
                  'info'
                }`}
              >
                {resource.category}
              </span>
              <span className="badge bg-secondary">{resource.type}</span>
            </div>
            <h5 className="card-title">{resource.title}</h5>
            <p className="card-text text-muted small">{resource.description.substring(0, 150)}...</p>
            {resource.content.author && (
              <p className="text-muted small mb-2">
                By {resource.content.author}
              </p>
            )}
            <div className="d-flex justify-content-between align-items-center mb-2">
              <div>
                <FaStar className="text-warning" />
                <span className="ms-1">{resource.rating.average.toFixed(1)}</span>
                <span className="text-muted ms-2">({resource.rating.count} reviews)</span>
              </div>
              <small className="text-muted">
                <FaEye className="me-1" />
                {resource.views} views
              </small>
            </div>
            <div className="d-flex gap-2">
              <a
                href={resource.content.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm btn-primary flex-fill"
              >
                View Resource
              </a>
              <button
                className={`btn btn-sm ${saved ? 'btn-success' : 'btn-outline-primary'}`}
                onClick={() => saved ? handleRemoveSaved(resource._id) : handleSave(resource._id)}
                title={saved ? "Remove from library" : "Save to library"}
              >
                <FaBookmark />
              </button>
              <button
                className="btn btn-sm btn-outline-info"
                onClick={() => setSelectedResource(resource)}
                title="View details"
              >
                Details
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">Educational Resources</h2>
          <p className="text-muted mb-0">Access health and wellness articles, videos, and podcasts</p>
        </div>
      </div>

      {/* Tabs */}
      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'browse' ? 'active' : ''}`}
            onClick={() => setActiveTab('browse')}
          >
            Browse All
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'recommended' ? 'active' : ''}`}
            onClick={() => setActiveTab('recommended')}
          >
            Recommended for You
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'saved' ? 'active' : ''}`}
            onClick={() => setActiveTab('saved')}
          >
            My Library ({savedResources.length})
          </button>
        </li>
      </ul>

      {activeTab === 'browse' && (
        <>
          {/* Search and Filters */}
          <div className="card mb-4">
            <div className="card-body">
              <form onSubmit={handleSearch} className="mb-3">
                <div className="input-group">
                  <span className="input-group-text">
                    <FaSearch />
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search educational resources..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <button className="btn btn-primary" type="submit">
                    Search
                  </button>
                </div>
              </form>

              <div className="d-flex flex-wrap gap-2">
                <div className="d-flex align-items-center me-3">
                  <FaFilter className="me-2 text-muted" />
                  <strong className="me-2">Type:</strong>
                  {types.map((type) => (
                    <button
                      key={type}
                      className={`btn btn-sm me-1 ${selectedType === type ? 'btn-primary' : 'btn-outline-secondary'}`}
                      onClick={() => setSelectedType(type)}
                    >
                      {type}
                    </button>
                  ))}
                </div>
                <div className="d-flex align-items-center">
                  <strong className="me-2">Category:</strong>
                  <select
                    className="form-select form-select-sm"
                    style={{ width: 'auto' }}
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Resources Grid */}
          <div className="row">
            {resources.length > 0 ? (
              resources.map((resource) => (
                <ResourceCard key={resource._id} resource={resource} />
              ))
            ) : (
              <div className="col-12">
                <div className="alert alert-info">
                  <FaBook className="me-2" />
                  No resources found. Try adjusting your search or filters.
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {activeTab === 'recommended' && (
        <div className="row">
          {recommendedResources.length > 0 ? (
            recommendedResources.map((resource) => (
              <ResourceCard key={resource._id} resource={resource} />
            ))
          ) : (
            <div className="col-12">
              <div className="alert alert-info">
                <FaBook className="me-2" />
                No personalized recommendations available yet. Complete your profile to get recommendations!
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'saved' && (
        <div className="row">
          {savedResources.length > 0 ? (
            savedResources.map((sr) => {
              const resource = sr.resource && typeof sr.resource === 'object' ? sr.resource : null;
              if (!resource) return null;
              return (
                <ResourceCard key={sr._id} resource={resource} />
              );
            })
          ) : (
            <div className="col-12">
              <div className="alert alert-info">
                <FaBookmark className="me-2" />
                Your saved library is empty. Save resources to access them later!
              </div>
            </div>
          )}
        </div>
      )}

      {/* Resource Detail Modal */}
      {selectedResource && (
        <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex={-1}>
          <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{selectedResource.title}</h5>
                <button type="button" className="btn-close" onClick={() => setSelectedResource(null)}></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <span className={`badge bg-${selectedResource.category === 'Nutrition' ? 'warning' : selectedResource.category === 'Exercise' ? 'primary' : 'info'}`}>
                    {selectedResource.category}
                  </span>
                  <span className="badge bg-secondary ms-2">{selectedResource.type}</span>
                  {selectedResource.isFeatured && (
                    <span className="badge bg-warning ms-2">Featured</span>
                  )}
                </div>
                <p className="mb-3">{selectedResource.description}</p>
                {selectedResource.content.author && (
                  <p className="text-muted mb-3">
                    <strong>Author:</strong> {selectedResource.content.author}
                  </p>
                )}
                {selectedResource.content.source && (
                  <p className="text-muted mb-3">
                    <strong>Source:</strong> {selectedResource.content.source}
                  </p>
                )}
                {selectedResource.content.duration && (
                  <p className="text-muted mb-3">
                    <strong>Duration:</strong> {selectedResource.content.duration} minutes
                  </p>
                )}
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div>
                    <FaStar className="text-warning" />
                    <strong className="ms-1">{selectedResource.rating.average.toFixed(1)}</strong>
                    <span className="text-muted ms-2">({selectedResource.rating.count} reviews)</span>
                  </div>
                  <small className="text-muted">
                    <FaEye className="me-1" />
                    {selectedResource.views} views
                  </small>
                </div>

                <div className="d-flex gap-2 mb-4">
                  <a
                    href={selectedResource.content.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary"
                  >
                    View Resource
                  </a>
                  <button
                    className={`btn ${isSaved[selectedResource._id] ? 'btn-success' : 'btn-outline-primary'}`}
                    onClick={() => isSaved[selectedResource._id] ? handleRemoveSaved(selectedResource._id) : handleSave(selectedResource._id)}
                  >
                    <FaBookmark className="me-1" />
                    {isSaved[selectedResource._id] ? 'Saved' : 'Save'}
                  </button>
                  <button
                    className="btn btn-outline-info"
                    onClick={() => setShowRatingModal(true)}
                  >
                    <FaStar className="me-1" />
                    Rate & Review
                  </button>
                  <button
                    className="btn btn-outline-secondary"
                    onClick={() => setShowDiscussionModal(true)}
                  >
                    <FaComment className="me-1" />
                    Discuss
                  </button>
                </div>

                {/* Reviews Section */}
                <div className="border-top pt-3 mb-3">
                  <h6>Reviews ({reviews.length})</h6>
                  {reviews.length > 0 ? (
                    <div className="mt-3">
                      {reviews.slice(0, 5).map((review) => (
                        <div key={review._id} className="mb-3 p-3 border rounded">
                          <div className="d-flex justify-content-between mb-2">
                            <strong>{review.user?.email || 'Anonymous'}</strong>
                            <div>
                              {[...Array(5)].map((_, i) => (
                                <FaStar
                                  key={i}
                                  className={i < review.rating ? 'text-warning' : 'text-muted'}
                                />
                              ))}
                            </div>
                          </div>
                          {review.review && <p className="mb-0">{review.review}</p>}
                          <small className="text-muted">
                            {format(new Date(review.createdAt), 'MMM dd, yyyy')}
                          </small>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted">No reviews yet. Be the first to review!</p>
                  )}
                </div>

                {/* Discussions Section */}
                <div className="border-top pt-3">
                  <h6>Discussions ({discussions.length})</h6>
                  {discussions.length > 0 ? (
                    <div className="mt-3">
                      {discussions.map((discussion) => {
                        // Check if current user liked this discussion
                        // Note: We need to compare with actual logged-in user ID
                        // For now, check if discussion has likes array with any items
                        const isLiked = discussion.likes && discussion.likes.length > 0;
                        return (
                          <div key={discussion._id} className="mb-3 p-3 border rounded">
                            <div className="d-flex justify-content-between mb-2">
                              <strong>{discussion.user?.email || 'Anonymous'}</strong>
                              <small className="text-muted">
                                {format(new Date(discussion.createdAt), 'MMM dd, yyyy HH:mm')}
                              </small>
                            </div>
                            <p className="mb-2">{discussion.content}</p>
                            <div className="d-flex gap-2 mb-2">
                              <button
                                className={`btn btn-sm ${isLiked ? 'btn-danger' : 'btn-outline-danger'}`}
                                onClick={() => handleLike(discussion._id)}
                              >
                                <FaHeart className="me-1" />
                                {discussion.likes.length}
                              </button>
                              <span className="btn btn-sm btn-outline-secondary">
                                <FaComment className="me-1" />
                                {discussion.replies.length}
                              </span>
                            </div>
                            
                            {/* Replies */}
                            {discussion.replies.length > 0 && (
                              <div className="ms-4 mt-2">
                                {discussion.replies.map((reply, idx) => (
                                  <div key={idx} className="mb-2 p-2 bg-light rounded">
                                    <strong>{reply.user?.email || 'Anonymous'}</strong>
                                    <p className="mb-1 small">{reply.content}</p>
                                    <small className="text-muted">
                                      {format(new Date(reply.createdAt), 'MMM dd, yyyy')}
                                    </small>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Reply Form */}
                            <div className="mt-2">
                              <div className="input-group input-group-sm">
                                <input
                                  type="text"
                                  className="form-control"
                                  placeholder="Write a reply..."
                                  value={replyContent[discussion._id] || ''}
                                  onChange={(e) => setReplyContent(prev => ({ ...prev, [discussion._id]: e.target.value }))}
                                  onKeyPress={(e) => e.key === 'Enter' && handleReply(discussion._id)}
                                />
                                <button
                                  className="btn btn-outline-primary"
                                  onClick={() => handleReply(discussion._id)}
                                >
                                  Reply
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-muted">No discussions yet. Start the conversation!</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rating Modal */}
      {showRatingModal && selectedResource && (
        <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex={-1}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Rate & Review: {selectedResource.title}</h5>
                <button type="button" className="btn-close" onClick={() => setShowRatingModal(false)}></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Rating *</label>
                  <div>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <FaStar
                        key={star}
                        className={`me-1 ${star <= rating ? 'text-warning' : 'text-muted'}`}
                        style={{ cursor: 'pointer', fontSize: '1.5rem' }}
                        onClick={() => setRating(star)}
                      />
                    ))}
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label">Review (Optional)</label>
                  <textarea
                    className="form-control"
                    rows={4}
                    placeholder="Share your thoughts about this resource..."
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowRatingModal(false)}>
                  Cancel
                </button>
                <button type="button" className="btn btn-primary" onClick={handleRate}>
                  Submit Rating
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Discussion Modal */}
      {showDiscussionModal && selectedResource && (
        <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex={-1}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Start Discussion: {selectedResource.title}</h5>
                <button type="button" className="btn-close" onClick={() => setShowDiscussionModal(false)}></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Your Discussion *</label>
                  <textarea
                    className="form-control"
                    rows={4}
                    placeholder="Share your thoughts, ask questions, or start a conversation about this resource..."
                    value={discussionContent}
                    onChange={(e) => setDiscussionContent(e.target.value)}
                    maxLength={2000}
                  />
                  <small className="text-muted">{discussionContent.length}/2000 characters</small>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowDiscussionModal(false)}>
                  Cancel
                </button>
                <button type="button" className="btn btn-primary" onClick={handleCreateDiscussion}>
                  Post Discussion
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Resources;
