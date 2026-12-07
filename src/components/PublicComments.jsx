import React, { useState, useEffect } from 'react';
import Button from './Button';

const INITIAL_PUBLIC_COMMENTS = [
  {
    id: 'pc-1',
    authorName: 'Rohan Mehta',
    authorRole: 'Verified Citizen',
    ward: 'Ward 8 • Green Glen Heights',
    category: 'Sanitation & Waste',
    categoryIcon: '🧹',
    rating: 5,
    content: 'Reported an overflowing garbage dump in my street. Within 24 hours, the municipal sanitation team cleared it and marked it resolved with photo proof! Absolutely impressed with the speed.',
    likes: 42,
    createdAt: '1 hour ago',
    timestamp: Date.now() - 1 * 60 * 60 * 1000,
    replies: [
      {
        id: 'rep-rohan-1',
        authorName: 'Municipal Sanitation Supervisor',
        authorRole: 'Official Resolver',
        isOfficial: true,
        content: 'Thank you Rohan! Daily collection routes have also been rescheduled to prevent future overflow in your sector.',
        createdAt: '45 mins ago'
      }
    ]
  },
  {
    id: 'pc-2',
    authorName: 'Aarav Patel',
    authorRole: 'Verified Citizen',
    ward: 'Ward 14 • Metro Enclave',
    category: 'Roads & Infrastructure',
    categoryIcon: '🕳️',
    rating: 5,
    content: 'Huge appreciation to the Road Works division! The severe pothole near the central junction was patched up within 36 hours of reporting. Smooth and safe commute now for all two-wheelers.',
    likes: 28,
    createdAt: '3 hours ago',
    timestamp: Date.now() - 3 * 60 * 60 * 1000,
    replies: [
      {
        id: 'rep-1',
        authorName: 'Suresh Kumar',
        authorRole: 'Roads & Highways Resolver',
        isOfficial: true,
        content: 'Thank you Aarav! Our hot-mix asphalt team was dispatched on Tuesday. Glad it made your commute safer.',
        createdAt: '2 hours ago'
      }
    ]
  },
  {
    id: 'pc-3',
    authorName: 'Priya Sharma',
    authorRole: 'Resident Association Officer',
    ward: 'Ward 19 • South Extension',
    category: 'Street Lighting',
    categoryIcon: '💡',
    rating: 5,
    content: 'A broken streetlight near our local secondary school was fixed right away. Complete transparency from pending to resolved status! Night safety for students has greatly improved.',
    likes: 35,
    createdAt: '6 hours ago',
    timestamp: Date.now() - 6 * 60 * 60 * 1000,
    replies: []
  },
  {
    id: 'pc-4',
    authorName: 'Sunita Deshmukh',
    authorRole: 'Resident Association Secretary',
    ward: 'Sector 7 • Garden Estate',
    category: 'Parks & Greenery',
    categoryIcon: '🌳',
    rating: 5,
    content: "The children's park playground equipment was repaired and freshly painted yesterday. The kids in our society are thrilled! CivicConnect makes civic accountability so seamless.",
    likes: 31,
    createdAt: '12 hours ago',
    timestamp: Date.now() - 12 * 60 * 60 * 1000,
    replies: []
  },
  {
    id: 'pc-5',
    authorName: 'Kavita Sen',
    authorRole: 'Verified Citizen',
    ward: 'Ward 22 • Lakeside Promenade',
    category: 'Street Lighting',
    categoryIcon: '💡',
    rating: 4,
    content: 'Streetlights along the 5th Cross lake road were restored yesterday evening. Much safer for pedestrians and evening joggers now. Would love to see additional solar lamps installed too!',
    likes: 19,
    createdAt: '1 day ago',
    timestamp: Date.now() - 24 * 60 * 60 * 1000,
    replies: [
      {
        id: 'rep-2',
        authorName: 'Electrical Wing Officer',
        authorRole: 'Municipal Administrator',
        isOfficial: true,
        content: 'Solar lamp expansion is slated for Phase 3 next quarter. Thanks for the suggestion Kavita!',
        createdAt: '18 hours ago'
      }
    ]
  },
  {
    id: 'pc-6',
    authorName: 'Suresh Kumar',
    authorRole: 'Electrical Department Resolver',
    ward: 'Ward 12 • Civic Center',
    category: 'General Feedback',
    categoryIcon: '📢',
    rating: 5,
    content: 'CivicConnect makes my job as a field technician so much easier. I get assigned clear tickets with exact GPS coordinates and issue details, which allows us to resolve complaints twice as fast.',
    likes: 47,
    createdAt: '2 days ago',
    timestamp: Date.now() - 48 * 60 * 60 * 1000,
    replies: []
  }
];

const CATEGORIES = [
  { label: 'All Topics', value: 'All', icon: '🌐' },
  { label: 'Roads & Infrastructure', value: 'Roads & Infrastructure', icon: '🕳️' },
  { label: 'Sanitation & Waste', value: 'Sanitation & Waste', icon: '🧹' },
  { label: 'Street Lighting', value: 'Street Lighting', icon: '💡' },
  { label: 'Water Supply', value: 'Water Supply', icon: '🚰' },
  { label: 'Parks & Greenery', value: 'Parks & Greenery', icon: '🌳' },
  { label: 'General Feedback', value: 'General Feedback', icon: '📢' }
];

const AVATAR_COLORS = [
  'linear-gradient(135deg, #2563eb, #1d4ed8)',
  'linear-gradient(135deg, #059669, #047857)',
  'linear-gradient(135deg, #7c3aed, #6d28d9)',
  'linear-gradient(135deg, #d97706, #b45309)',
  'linear-gradient(135deg, #db2777, #be185d)',
  'linear-gradient(135deg, #0284c7, #0369a1)'
];

function getAvatarColor(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % AVATAR_COLORS.length;
  return AVATAR_COLORS[index];
}

function PublicComments({ currentUser }) {
  const [comments, setComments] = useState(() => {
    try {
      const saved = localStorage.getItem('civic_public_comments_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Error reading civic_public_comments_v2', e);
    }
    return INITIAL_PUBLIC_COMMENTS;
  });

  const [likedCommentIds, setLikedCommentIds] = useState(() => {
    try {
      const saved = localStorage.getItem('civic_liked_comments');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error reading civic_liked_comments', e);
    }
    return [];
  });

  // Filters & Sorting
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStarRating, setSelectedStarRating] = useState('All'); // 'All' | 5 | 4 | 3 | 2 | 1
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'likes' | 'rating'
  const [searchQuery, setSearchQuery] = useState('');

  // Comment submission form state
  const [formName, setFormName] = useState(currentUser?.name || '');
  const [formWard, setFormWard] = useState(currentUser?.ward || '');
  const [formCategory, setFormCategory] = useState('Roads & Infrastructure');
  const [formRating, setFormRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [formContent, setFormContent] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [formError, setFormError] = useState('');

  // Reply state
  const [replyingToId, setReplyingToId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [replyAuthor, setReplyAuthor] = useState(currentUser?.name || '');

  // Keep form author name updated if currentUser changes
  useEffect(() => {
    if (currentUser?.name) {
      setFormName(currentUser.name);
      setReplyAuthor(currentUser.name);
    }
  }, [currentUser]);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('civic_public_comments_v2', JSON.stringify(comments));
  }, [comments]);

  useEffect(() => {
    localStorage.setItem('civic_liked_comments', JSON.stringify(likedCommentIds));
  }, [likedCommentIds]);

  const handleLike = (id) => {
    const isLiked = likedCommentIds.includes(id);
    setComments((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          return {
            ...c,
            likes: isLiked ? Math.max(0, c.likes - 1) : c.likes + 1
          };
        }
        return c;
      })
    );

    setLikedCommentIds((prev) =>
      isLiked ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmitComment = (e) => {
    e.preventDefault();
    setFormError('');

    const nameToUse = currentUser ? currentUser.name : formName.trim();
    if (!nameToUse) {
      setFormError('Please enter your full name.');
      return;
    }

    if (!formContent.trim()) {
      setFormError('Please write your review or feedback.');
      return;
    }

    if (formContent.trim().length < 10) {
      setFormError('Comment should be at least 10 characters long.');
      return;
    }

    const catObj = CATEGORIES.find((c) => c.value === formCategory) || CATEGORIES[1];

    let roleTag = 'Verified Citizen';
    if (currentUser) {
      if (currentUser.role === 'admin') roleTag = 'Municipal Admin';
      else if (currentUser.role === 'resolver') roleTag = 'Department Resolver';
      else roleTag = 'Verified Citizen';
    } else {
      roleTag = 'Local Resident';
    }

    const newComment = {
      id: `pc-${Date.now()}`,
      authorName: nameToUse,
      authorRole: roleTag,
      ward: formWard.trim() ? formWard.trim() : 'Local Community Ward',
      category: formCategory,
      categoryIcon: catObj.icon,
      rating: formRating,
      content: formContent.trim(),
      likes: 1,
      createdAt: 'Just now',
      timestamp: Date.now(),
      replies: []
    };

    setComments((prev) => [newComment, ...prev]);
    setLikedCommentIds((prev) => [...prev, newComment.id]);

    // Reset form
    if (!currentUser) setFormName('');
    setFormWard('');
    setFormContent('');
    setFormRating(5);
    setSuccessMessage('Thank you! Your rating and public feedback have been published to the community board.');
    setIsFormOpen(false);

    setTimeout(() => {
      setSuccessMessage('');
    }, 5000);
  };

  const handleAddReply = (commentId) => {
    if (!replyText.trim()) return;

    const authorNameToUse = currentUser ? currentUser.name : (replyAuthor.trim() || 'Resident');
    let role = 'Citizen Response';
    let isOfficial = false;

    if (currentUser) {
      if (currentUser.role === 'admin') {
        role = 'Municipal Admin';
        isOfficial = true;
      } else if (currentUser.role === 'resolver') {
        role = 'Department Resolver';
        isOfficial = true;
      } else {
        role = 'Verified Citizen';
      }
    }

    const newReply = {
      id: `rep-${Date.now()}`,
      authorName: authorNameToUse,
      authorRole: role,
      isOfficial,
      content: replyText.trim(),
      createdAt: 'Just now'
    };

    setComments((prev) =>
      prev.map((c) => {
        if (c.id === commentId) {
          return {
            ...c,
            replies: [...(c.replies || []), newReply]
          };
        }
        return c;
      })
    );

    setReplyText('');
    setReplyingToId(null);
  };

  // Dynamic Rating & Scorecard Computations
  const totalReviews = comments.length;
  const avgRating = (
    comments.reduce((acc, c) => acc + (c.rating || 5), 0) / (totalReviews || 1)
  ).toFixed(1);

  const starCounts = {
    5: comments.filter((c) => (c.rating || 5) === 5).length,
    4: comments.filter((c) => c.rating === 4).length,
    3: comments.filter((c) => c.rating === 3).length,
    2: comments.filter((c) => c.rating === 2).length,
    1: comments.filter((c) => c.rating === 1).length
  };

  const satisfactionRate = Math.round(
    ((starCounts[5] + starCounts[4]) / (totalReviews || 1)) * 100
  );

  // Filter & sort logic
  const filteredComments = comments
    .filter((c) => {
      const matchesCategory = selectedCategory === 'All' || c.category === selectedCategory;
      const matchesRating = selectedStarRating === 'All' || (c.rating || 5) === selectedStarRating;
      const matchesSearch =
        searchQuery === '' ||
        c.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.authorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.ward.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesRating && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'likes') return b.likes - a.likes;
      if (sortBy === 'rating') return b.rating - a.rating;
      return (b.timestamp || 0) - (a.timestamp || 0);
    });

  return (
    <div className="public-comments-container">
      {/* ========================================================
          COMMUNITY RATING & SCORECARD OVERVIEW
          ======================================================== */}
      <div className="community-rating-scorecard-card">
        {/* Left Column: Big Average Rating */}
        <div className="scorecard-left">
          <div className="scorecard-big-number">{avgRating}</div>
          <div className="scorecard-stars">
            {'★'.repeat(Math.round(avgRating))}
            {'☆'.repeat(5 - Math.round(avgRating))}
          </div>
          <div className="scorecard-subtext">
            Based on <strong>{totalReviews} verified community ratings</strong>
          </div>
          <div className="scorecard-badge">
            <span className="badge-icon">✓</span> 100% Transparent Citizen Feedback
          </div>
        </div>

        {/* Center Column: Interactive Star Distribution Breakdown */}
        <div className="scorecard-center">
          <div className="distribution-header">
            <span>Rating Breakdown</span>
            {selectedStarRating !== 'All' && (
              <button
                className="reset-star-filter"
                onClick={() => setSelectedStarRating('All')}
              >
                Clear {selectedStarRating}★ Filter
              </button>
            )}
          </div>

          {[5, 4, 3, 2, 1].map((star) => {
            const count = starCounts[star] || 0;
            const pct = Math.round((count / (totalReviews || 1)) * 100);
            const isSelected = selectedStarRating === star;

            return (
              <div
                key={star}
                className={`star-bar-row ${isSelected ? 'selected' : ''}`}
                onClick={() =>
                  setSelectedStarRating(selectedStarRating === star ? 'All' : star)
                }
                title={`Click to filter by ${star} star reviews (${count})`}
              >
                <div className="star-row-label">
                  <span>{star}</span>
                  <span className="gold-star">★</span>
                </div>

                <div className="star-progress-track">
                  <div
                    className="star-progress-fill"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="star-row-count">
                  {pct}% <span>({count})</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Key Trust Highlights & Call to Action */}
        <div className="scorecard-right">
          <div className="metric-highlight">
            <div className="metric-icon">📈</div>
            <div>
              <div className="metric-value">{satisfactionRate}% Positive</div>
              <div className="metric-desc">Citizen Resolution Satisfaction</div>
            </div>
          </div>

          <div className="metric-highlight">
            <div className="metric-icon">⚡</div>
            <div>
              <div className="metric-value">&lt; 24h Response</div>
              <div className="metric-desc">Average Municipal Action Time</div>
            </div>
          </div>

          <div className="scorecard-cta-wrapper">
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsFormOpen((prev) => !prev)}
            >
              {isFormOpen ? '✖ Close Review Form' : '✍️ Write Review & Rate'}
            </Button>
          </div>
        </div>
      </div>

      {/* Success Notification Alert */}
      {successMessage && (
        <div className="public-comment-alert success">
          <span className="alert-icon">🎉</span>
          <span>{successMessage}</span>
          <button className="alert-close" onClick={() => setSuccessMessage('')}>×</button>
        </div>
      )}

      {/* Interactive Review Form */}
      {isFormOpen && (
        <div className="comment-form-card">
          <div className="comment-form-header">
            <div>
              <h3>Share Your Rating & Experience</h3>
              <p>Rate the local municipal service, praise field workers, or suggest civic improvements for your ward.</p>
            </div>
            {currentUser && (
              <span className="verified-user-badge">
                ✓ Verified as <strong>{currentUser.name}</strong> ({currentUser.role})
              </span>
            )}
          </div>

          {formError && (
            <div className="public-comment-alert error">
              <span>⚠️ {formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmitComment} className="comment-form">
            <div className="form-grid-2">
              {!currentUser && (
                <div className="form-group">
                  <label>Your Full Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Meera Raman"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    required
                  />
                </div>
              )}

              <div className="form-group">
                <label>Ward / Locality / Society</label>
                <input
                  type="text"
                  placeholder="e.g. Ward 18, Indiranagar"
                  value={formWard}
                  onChange={(e) => setFormWard(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Category / Municipal Department</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                >
                  {CATEGORIES.filter((c) => c.value !== 'All').map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.icon} {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Your Experience Rating *</label>
                <div className="star-picker">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      className={`star-btn ${star <= (hoverRating || formRating) ? 'active' : ''}`}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setFormRating(star)}
                      title={`${star} Star`}
                    >
                      ★
                    </button>
                  ))}
                  <span className="star-rating-label">
                    {formRating === 5 && '🌟 Excellent Service (5/5)'}
                    {formRating === 4 && '👍 Very Good (4/5)'}
                    {formRating === 3 && '👌 Average / Satisfactory (3/5)'}
                    {formRating === 2 && '⚠️ Needs Work (2/5)'}
                    {formRating === 1 && '🚨 Unsatisfactory (1/5)'}
                  </span>
                </div>
              </div>
            </div>

            <div className="form-group" style={{ marginTop: '0.8rem' }}>
              <label>Your Public Review & Feedback *</label>
              <textarea
                rows={3}
                placeholder="Describe your experience with complaint resolution, road repairs, waste cleanup, or general civic management..."
                value={formContent}
                onChange={(e) => setFormContent(e.target.value)}
                required
              />
              <span className="char-count">{formContent.length} characters</span>
            </div>

            <div className="comment-form-actions">
              <Button variant="outline" size="sm" onClick={() => setIsFormOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" type="submit">
                Publish Review & Rating ⭐
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Filter and Search Controls Bar */}
      <div className="comments-toolbar">
        {/* Category Filter Pills */}
        <div className="category-chips">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              className={`category-chip ${selectedCategory === cat.value ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat.value)}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
              {cat.value === 'All' && <span className="chip-count">({totalReviews})</span>}
            </button>
          ))}
        </div>

        {/* Search, Star Filter & Sort Controls */}
        <div className="toolbar-controls">
          <div className="search-input-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search reviews, wards, or topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button className="clear-search-btn" onClick={() => setSearchQuery('')}>×</button>
            )}
          </div>

          <div className="star-filter-dropdown-wrapper">
            <label>Rating:</label>
            <select
              value={selectedStarRating}
              onChange={(e) =>
                setSelectedStarRating(e.target.value === 'All' ? 'All' : Number(e.target.value))
              }
            >
              <option value="All">All Stars (★ 1-5)</option>
              <option value="5">⭐⭐⭐⭐⭐ (5 Stars)</option>
              <option value="4">⭐⭐⭐⭐ (4 Stars)</option>
              <option value="3">⭐⭐⭐ (3 Stars)</option>
              <option value="2">⭐⭐ (2 Stars)</option>
              <option value="1">⭐ (1 Star)</option>
            </select>
          </div>

          <div className="sort-dropdown-wrapper">
            <label>Sort:</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="newest">🕒 Most Recent</option>
              <option value="likes">❤️ Most Helpful</option>
              <option value="rating">⭐ Highest Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Filter Notice Banner if Active */}
      {(selectedStarRating !== 'All' || selectedCategory !== 'All' || searchQuery) && (
        <div className="active-filter-badge-bar">
          <span>Active Filters:</span>
          {selectedCategory !== 'All' && (
            <span className="filter-pill-tag">
              Category: {selectedCategory}{' '}
              <button onClick={() => setSelectedCategory('All')}>×</button>
            </span>
          )}
          {selectedStarRating !== 'All' && (
            <span className="filter-pill-tag">
              Rating: {selectedStarRating} Stars{' '}
              <button onClick={() => setSelectedStarRating('All')}>×</button>
            </span>
          )}
          {searchQuery && (
            <span className="filter-pill-tag">
              Search: "{searchQuery}"{' '}
              <button onClick={() => setSearchQuery('')}>×</button>
            </span>
          )}
          <button
            className="clear-all-filters-btn"
            onClick={() => {
              setSelectedCategory('All');
              setSelectedStarRating('All');
              setSearchQuery('');
            }}
          >
            Clear All
          </button>
        </div>
      )}

      {/* Reviews & Comments List */}
      <div className="comments-stream">
        {filteredComments.length === 0 ? (
          <div className="no-comments-box">
            <div className="empty-icon">⭐</div>
            <h4>No reviews match your selected filter</h4>
            <p>
              Try clearing your search or switching categories/ratings to view more community feedback.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedCategory('All');
                setSelectedStarRating('All');
                setSearchQuery('');
              }}
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          filteredComments.map((comment) => {
            const isLiked = likedCommentIds.includes(comment.id);
            const avatarBg = getAvatarColor(comment.authorName);
            const initial = comment.authorName.charAt(0).toUpperCase();

            return (
              <div key={comment.id} className="comment-feed-card">
                {/* Top Row: User details & Rating */}
                <div className="comment-card-top">
                  <div className="comment-author-info">
                    <div className="comment-avatar" style={{ background: avatarBg }}>
                      {initial}
                    </div>
                    <div>
                      <div className="author-title-row">
                        <span className="author-name">{comment.authorName}</span>
                        <span className="author-role-tag">{comment.authorRole}</span>
                        {comment.ward && (
                          <span className="ward-location-pill">📍 {comment.ward}</span>
                        )}
                      </div>
                      <div className="comment-meta-row">
                        <span className="category-pill-tag">
                          {comment.categoryIcon} {comment.category}
                        </span>
                        <span className="dot-separator">•</span>
                        <span className="comment-timestamp">{comment.createdAt}</span>
                      </div>
                    </div>
                  </div>

                  <div className="comment-rating-stars" title={`${comment.rating || 5} out of 5 stars`}>
                    {'★'.repeat(comment.rating || 5)}
                    {'☆'.repeat(5 - (comment.rating || 5))}
                  </div>
                </div>

                {/* Comment Content */}
                <p className="comment-body-text">"{comment.content}"</p>

                {/* Card Actions: Helpful / Upvote & Reply */}
                <div className="comment-card-actions">
                  <button
                    className={`action-btn upvote-btn ${isLiked ? 'liked' : ''}`}
                    onClick={() => handleLike(comment.id)}
                    title={isLiked ? 'Helpful marked' : 'Mark as helpful'}
                  >
                    <span className="heart-icon">{isLiked ? '❤️' : '🤍'}</span>
                    <span className="like-counter">
                      {comment.likes} {comment.likes === 1 ? 'Helpful' : 'Helpful'}
                    </span>
                  </button>

                  <button
                    className="action-btn reply-btn"
                    onClick={() => {
                      setReplyingToId(replyingToId === comment.id ? null : comment.id);
                      setReplyText('');
                    }}
                  >
                    <span>💬</span>
                    <span>
                      {comment.replies && comment.replies.length > 0
                        ? `${comment.replies.length} ${comment.replies.length === 1 ? 'Response' : 'Responses'}`
                        : 'Respond'}
                    </span>
                  </button>
                </div>

                {/* Replies Thread */}
                {comment.replies && comment.replies.length > 0 && (
                  <div className="replies-thread">
                    {comment.replies.map((reply) => (
                      <div
                        key={reply.id}
                        className={`reply-item ${reply.isOfficial ? 'official-reply' : ''}`}
                      >
                        <div className="reply-header">
                          <div className="reply-author-info">
                            <span className="reply-author-name">{reply.authorName}</span>
                            <span className={`reply-role-tag ${reply.isOfficial ? 'official-tag' : ''}`}>
                              {reply.isOfficial ? '🏛️ ' : ''}{reply.authorRole}
                            </span>
                          </div>
                          <span className="reply-timestamp">{reply.createdAt}</span>
                        </div>
                        <p className="reply-text">{reply.content}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Inline Reply Box */}
                {replyingToId === comment.id && (
                  <div className="inline-reply-box">
                    <div className="reply-input-row">
                      {!currentUser && (
                        <input
                          type="text"
                          placeholder="Your Name"
                          className="reply-name-input"
                          value={replyAuthor}
                          onChange={(e) => setReplyAuthor(e.target.value)}
                        />
                      )}
                      <input
                        type="text"
                        placeholder="Write a constructive response or note..."
                        className="reply-content-input"
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddReply(comment.id);
                          }
                        }}
                        autoFocus
                      />
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleAddReply(comment.id)}
                        disabled={!replyText.trim()}
                      >
                        Submit
                      </Button>
                      <button
                        className="cancel-reply-btn"
                        onClick={() => setReplyingToId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default PublicComments;
