import React, { useState, useEffect } from 'react';
import { 
  Search, Flame, ThumbsUp, ThumbsDown, AlertCircle, ExternalLink, 
  Sparkles, Smile, Frown, Meh, TrendingUp, MessageSquare, 
  Check, Copy, Mail, User, LayoutGrid, RotateCcw, Key
} from 'lucide-react';
import { fetchSubredditHot } from './utils/reddit';
import { analyzeSubredditVibe } from './utils/sentiment';
import './App.css';

// Inline SVG replacement for the Github logo (removed from newer Lucide versions)
const Github = ({ size = 16, className = '' }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const POPULAR_SUBREDDITS = [
  'javascript', 'reactjs', 'gaming', 'funny', 'todayilearned', 'movies', 'explainlikeimfive', 'aww'
];

function App() {
  // Reddit data fetching states
  const [subredditInput, setSubredditInput] = useState('javascript');
  const [activeSubreddit, setActiveSubreddit] = useState('javascript');
  const [posts, setPosts] = useState([]);
  const [vibeData, setVibeData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Reddit OAuth Token (for live data since May 2026 API locks)
  const [redditToken, setRedditToken] = useState(() => localStorage.getItem('vibecheck_reddit_token') || '');

  // Filter/Sort states for the post grid
  const [filterType, setFilterType] = useState('all');
  const [sortBy, setSortBy] = useState('default');
  const [searchQuery, setSearchQuery] = useState('');

  // Save token to local storage
  useEffect(() => {
    localStorage.setItem('vibecheck_reddit_token', redditToken);
  }, [redditToken]);

  // Initial load & token change trigger
  useEffect(() => {
    handleFetchSubreddit(activeSubreddit);
  }, [activeSubreddit, redditToken]);

  const handleFetchSubreddit = async (subName) => {
    setLoading(true);
    setError(null);
    try {
      const fetchedPosts = await fetchSubredditHot(subName, redditToken);
      const analyzed = analyzeSubredditVibe(fetchedPosts);
      // Keep track of the mock status
      analyzed.isMock = fetchedPosts.isMock;
      setPosts(fetchedPosts);
      setVibeData(analyzed);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Something went wrong while fetching data.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (subredditInput.trim()) {
      setActiveSubreddit(subredditInput.trim());
    }
  };

  const selectQuickSubreddit = (subName) => {
    setSubredditInput(subName);
    setActiveSubreddit(subName);
  };

  // Filter and sort analyzed posts
  const getFilteredAndSortedPosts = () => {
    if (!vibeData || !vibeData.analyzedPosts) return [];
    
    let result = [...vibeData.analyzedPosts];

    // Filter by type
    if (filterType !== 'all') {
      result = result.filter(post => post.sentimentType === filterType);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(post => post.title.toLowerCase().includes(q));
    }

    // Sort
    if (sortBy === 'score') {
      result.sort((a, b) => b.score - a.score);
    } else if (sortBy === 'sentiment') {
      result.sort((a, b) => b.sentimentScore - a.sentimentScore);
    } else if (sortBy === 'sentiment-desc') {
      result.sort((a, b) => a.sentimentScore - b.sentimentScore);
    }

    return result;
  };

  const filteredPosts = getFilteredAndSortedPosts();

  // Color mappings
  const getVibeColor = (score) => {
    if (score >= 70) return '#10B981'; // positive green
    if (score >= 45) return '#6B7280'; // neutral grey
    return '#EF4444'; // negative red
  };

  return (
    <div className="app-container">
      {/* Sidebar Controls */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">
            <Sparkles className="icon-spark" />
          </div>
          <div>
            <h1>Vibe Check</h1>
            <p>Reddit Sentiment Dashboard</p>
          </div>
        </div>

        <form onSubmit={handleSearchSubmit} className="search-form">
          <div className="search-wrapper">
            <span className="r-prefix">r/</span>
            <input 
              type="text" 
              placeholder="subreddit name..."
              value={subredditInput}
              onChange={(e) => setSubredditInput(e.target.value)}
            />
            <button type="submit" disabled={loading}>
              <Search size={18} />
            </button>
          </div>
        </form>

        <div className="quick-tags-section">
          <h3>Popular Subreddits</h3>
          <div className="quick-tags">
            {POPULAR_SUBREDDITS.map(sub => (
              <button 
                key={sub} 
                onClick={() => selectQuickSubreddit(sub)}
                className={`tag-btn ${activeSubreddit === sub ? 'active' : ''}`}
              >
                r/{sub}
              </button>
            ))}
          </div>
        </div>

        {/* API Settings Box */}
        <div className="api-settings-card">
          <div className="card-header-with-icon">
            <Key size={16} className="icon-purple" />
            <h3>Reddit OAuth Settings</h3>
          </div>
          <p className="card-desc">Public access is rate-limited or blocked by Reddit. Paste a Bearer token to fetch live data.</p>
          
          <div className="input-group">
            <input 
              type="password" 
              placeholder="Paste Reddit Access Token..."
              value={redditToken}
              onChange={(e) => setRedditToken(e.target.value)}
            />
          </div>
          {redditToken && (
            <button 
              type="button" 
              className="clear-token-btn"
              onClick={() => { setRedditToken(''); localStorage.removeItem('vibecheck_reddit_token'); }}
            >
              Clear Token
            </button>
          )}
        </div>

      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        <header className="content-header">
          <div className="header-info">
            <h2>r/{activeSubreddit}</h2>
            <div className="header-badges">
              <span className="badge badge-primary">Hot Feed</span>
              <span className="badge badge-secondary">50 Posts Analyzed</span>
            </div>
          </div>
          <button 
            className="refresh-btn" 
            onClick={() => handleFetchSubreddit(activeSubreddit)}
            disabled={loading}
          >
            <RotateCcw size={16} className={loading ? 'spinning' : ''} />
            Refresh
          </button>
        </header>

        {/* MOCK DATA WARNING BANNER */}
        {vibeData && vibeData.isMock && !loading && !error && (
          <div className="mock-banner">
            <AlertCircle size={18} className="banner-icon" />
            <div className="banner-text">
              <strong>Displaying Cached/Mock Data:</strong> Reddit deprecated unauthenticated `.json` API requests in May 2026 (returning 403 Forbidden). Paste an OAuth Access Token in the sidebar settings to retrieve live Reddit feeds.
            </div>
          </div>
        )}

        {loading && (
          <div className="loading-state">
            <div className="loader"></div>
            <p>Scanning r/{activeSubreddit} vibe parameters...</p>
          </div>
        )}

        {error && (
          <div className="error-state">
            <AlertCircle className="error-icon" size={48} />
            <h3>Failed to Fetch Vibe Metrics</h3>
            <p>{error}</p>
            <button className="btn-secondary" onClick={() => handleFetchSubreddit(activeSubreddit)}>
              Try Again
            </button>
          </div>
        )}
        {!loading && !error && vibeData && (
          <div className="dashboard-grid">
            
            {/* KEY METRICS STATS (HORIZONTAL STRIP) */}
            <div className="metrics-summary-grid">
              {/* OVERALL VIBE SCORE */}
              <div className="dashboard-card metric-card card-vibe-index">
                <div className="card-top">
                  <TrendingUp size={24} className="icon icon-indigo" />
                  <span className="metric-pct">
                    {vibeData.vibeScore}%
                  </span>
                </div>
                <div className="card-bottom">
                  <h3>{vibeData.vibeLabel}</h3>
                  <p>Overall Vibe Score</p>
                </div>
              </div>

              {/* POSITIVE CARD */}
              <div className="dashboard-card metric-card card-positive">
                <div className="card-top">
                  <Smile size={24} className="icon" />
                  <span className="metric-pct">
                    {Math.round((vibeData.positiveCount / posts.length) * 100)}%
                  </span>
                </div>
                <div className="card-bottom">
                  <h3>{vibeData.positiveCount} Posts</h3>
                  <p>Positive Vibe</p>
                </div>
              </div>

              {/* NEUTRAL CARD */}
              <div className="dashboard-card metric-card card-neutral">
                <div className="card-top">
                  <Meh size={24} className="icon" />
                  <span className="metric-pct">
                    {Math.round((vibeData.neutralCount / posts.length) * 100)}%
                  </span>
                </div>
                <div className="card-bottom">
                  <h3>{vibeData.neutralCount} Posts</h3>
                  <p>Neutral Vibe</p>
                </div>
              </div>

              {/* NEGATIVE CARD */}
              <div className="dashboard-card metric-card card-negative">
                <div className="card-top">
                  <Frown size={24} className="icon" />
                  <span className="metric-pct">
                    {Math.round((vibeData.negativeCount / posts.length) * 100)}%
                  </span>
                </div>
                <div className="card-bottom">
                  <h3>{vibeData.negativeCount} Posts</h3>
                  <p>Negative Vibe</p>
                </div>
              </div>
            </div>

            {/* VISUAL DIAGRAMS AND WORDS ROW */}
            <div className="main-visuals-grid">
              {/* VIBE METER GAUGE */}
              <div className="dashboard-card vibe-gauge-card">
                <h3>Vibe Meter Gauge</h3>
                <p className="card-subtitle">Real-time dial gauge visualization</p>
                
                <div className="gauge-container">
                  <svg width="200" height="120" className="gauge-svg">
                    {/* Gauge Arc Background */}
                    <path 
                      d="M 20 100 A 80 80 0 0 1 180 100" 
                      fill="none" 
                      stroke="#E2E8F0" 
                      strokeWidth="16" 
                      strokeLinecap="round"
                    />
                    {/* Gauge Arc Filled */}
                    <path 
                      d="M 20 100 A 80 80 0 0 1 180 100" 
                      fill="none" 
                      stroke={getVibeColor(vibeData.vibeScore)} 
                      strokeWidth="16" 
                      strokeLinecap="round"
                      strokeDasharray="251"
                      strokeDashoffset={251 - (251 * vibeData.vibeScore) / 100}
                      className="gauge-fill"
                    />
                    {/* Gauge Center text */}
                    <text x="100" y="85" textAnchor="middle" className="gauge-value" fill="var(--text-main)">
                      {vibeData.vibeScore}%
                    </text>
                  </svg>
                </div>

                <div className="gauge-labels">
                  <span className="label-neg">Negative</span>
                  <span className="label-pos">Positive</span>
                </div>
                
                <div className="vibe-verdict">
                  <span className="label">Verdict:</span>
                  <span className="verdict-value" style={{ color: getVibeColor(vibeData.vibeScore) }}>
                    {vibeData.vibeLabel}
                  </span>
                </div>
              </div>

              {/* CHARTS RIGHT STACK */}
              <div className="visuals-right-column">
                {/* SENTIMENT DISTRIBUTION CHART */}
                <div className="dashboard-card distribution-card">
                  <h3>Vibe Spread Distribution</h3>
                  <p className="card-subtitle">Visualizing the ratio of Positive, Neutral, and Negative sentiments</p>
                  
                  <div className="spread-bar">
                    {vibeData.positiveCount > 0 && (
                      <div 
                        className="spread-segment pos-segment" 
                        style={{ width: `${(vibeData.positiveCount / posts.length) * 100}%` }}
                        title={`Positive: ${vibeData.positiveCount}`}
                      >
                        <span>{Math.round((vibeData.positiveCount / posts.length) * 100)}%</span>
                      </div>
                    )}
                    {vibeData.neutralCount > 0 && (
                      <div 
                        className="spread-segment neu-segment" 
                        style={{ width: `${(vibeData.neutralCount / posts.length) * 100}%` }}
                        title={`Neutral: ${vibeData.neutralCount}`}
                      >
                        <span>{Math.round((vibeData.neutralCount / posts.length) * 100)}%</span>
                      </div>
                    )}
                    {vibeData.negativeCount > 0 && (
                      <div 
                        className="spread-segment neg-segment" 
                        style={{ width: `${(vibeData.negativeCount / posts.length) * 100}%` }}
                        title={`Negative: ${vibeData.negativeCount}`}
                      >
                        <span>{Math.round((vibeData.negativeCount / posts.length) * 100)}%</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="spread-legend">
                    <div className="legend-item"><span className="dot dot-pos"></span> Positive ({vibeData.positiveCount})</div>
                    <div className="legend-item"><span className="dot dot-neu"></span> Neutral ({vibeData.neutralCount})</div>
                    <div className="legend-item"><span className="dot dot-neg"></span> Negative ({vibeData.negativeCount})</div>
                  </div>
                </div>

                {/* KEYWORDS CLOUD */}
                <div className="dashboard-card keywords-card">
                  <h3>Sentiment Drivers (Key Terms)</h3>
                  <p className="card-subtitle font-sm">Common words in the feed driving the mood</p>
                  
                  {vibeData.topKeywords.length > 0 ? (
                    <div className="keywords-cloud">
                      {vibeData.topKeywords.map(keyword => (
                        <span 
                          key={keyword.word} 
                          className={`keyword-tag tag-${keyword.sentiment}`}
                          style={{ fontSize: `${Math.min(1.4, 0.85 + (keyword.count * 0.12))}rem` }}
                        >
                          {keyword.word} 
                          <span className="count">{keyword.count}</span>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="no-keywords">No significant sentiment-carrying words detected in post titles.</p>
                  )}
                </div>
              </div>
            </div>

            {/* HIGHLIGHT CARDS (BEST & WORST POSTS) */}
            <div className="highlights-container full-width">
              <div className="dashboard-card highlight-card pos-highlight">
                <div className="highlight-badge pos">
                  <ThumbsUp size={14} /> Most Positive Post
                </div>
                {vibeData.mostPositivePost ? (
                  <div className="highlight-content">
                    <h4 className="post-title">{vibeData.mostPositivePost.title}</h4>
                    <div className="highlight-meta">
                      <span className="score">Score: +{vibeData.mostPositivePost.sentimentScore}</span>
                      <span className="upvotes"><Flame size={12} /> {vibeData.mostPositivePost.score}</span>
                      <span className="comments"><MessageSquare size={12} /> {vibeData.mostPositivePost.num_comments}</span>
                    </div>
                    <a href={vibeData.mostPositivePost.permalink} target="_blank" rel="noopener noreferrer" className="view-reddit-btn">
                      View on Reddit <ExternalLink size={12} />
                    </a>
                  </div>
                ) : (
                  <p className="no-highlight-text">No positive posts found in this feed.</p>
                )}
              </div>

              <div className="dashboard-card highlight-card neg-highlight">
                <div className="highlight-badge neg">
                  <ThumbsDown size={14} /> Most Negative Post
                </div>
                {vibeData.mostNegativePost ? (
                  <div className="highlight-content">
                    <h4 className="post-title">{vibeData.mostNegativePost.title}</h4>
                    <div className="highlight-meta">
                      <span className="score">Score: {vibeData.mostNegativePost.sentimentScore}</span>
                      <span className="upvotes"><Flame size={12} /> {vibeData.mostNegativePost.score}</span>
                      <span className="comments"><MessageSquare size={12} /> {vibeData.mostNegativePost.num_comments}</span>
                    </div>
                    <a href={vibeData.mostNegativePost.permalink} target="_blank" rel="noopener noreferrer" className="view-reddit-btn">
                      View on Reddit <ExternalLink size={12} />
                    </a>
                  </div>
                ) : (
                  <p className="no-highlight-text">No negative posts found in this feed.</p>
                )}
              </div>
            </div>

            {/* POSTS LIST & FILTER DATA GRID */}
            <div className="dashboard-card full-width data-grid-card">
              <div className="grid-header">
                <div>
                  <h3>Analyzed Feed</h3>
                  <p className="card-subtitle">Scroll through the top 50 hot posts and their scores</p>
                </div>
                <div className="grid-filters">
                  {/* Text search */}
                  <div className="grid-search-wrapper">
                    <Search size={14} className="search-icon" />
                    <input 
                      type="text" 
                      placeholder="Search posts..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>

                  {/* Filter selector */}
                  <div className="filter-buttons">
                    <button 
                      onClick={() => setFilterType('all')} 
                      className={filterType === 'all' ? 'active' : ''}
                    >
                      All
                    </button>
                    <button 
                      onClick={() => setFilterType('positive')} 
                      className={filterType === 'positive' ? 'active' : ''}
                    >
                      Positive
                    </button>
                    <button 
                      onClick={() => setFilterType('neutral')} 
                      className={filterType === 'neutral' ? 'active' : ''}
                    >
                      Neutral
                    </button>
                    <button 
                      onClick={() => setFilterType('negative')} 
                      className={filterType === 'negative' ? 'active' : ''}
                    >
                      Negative
                    </button>
                  </div>

                  {/* Sorting dropdown */}
                  <select 
                    className="grid-sort-select"
                    value={sortBy} 
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="default">Default Order</option>
                    <option value="score">Sort by Upvotes</option>
                    <option value="sentiment">Sort: Most Positive</option>
                    <option value="sentiment-desc">Sort: Most Negative</option>
                  </select>
                </div>
              </div>

              {filteredPosts.length > 0 ? (
                <div className="posts-table-wrapper">
                  <table className="posts-table">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Sentiment Score</th>
                        <th>Engagement</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredPosts.map((post, idx) => (
                        <tr key={post.id || idx}>
                          <td className="col-title">
                            <span className="post-headline">{post.title}</span>
                            <div className="post-author-sub">
                              by u/{post.author}
                            </div>
                          </td>
                          <td className="col-vibe">
                            <div className="vibe-score-cell">
                              <span className={`vibe-badge badge-${post.sentimentType}`}>
                                {post.sentimentType === 'positive' && <Smile size={12} />}
                                {post.sentimentType === 'neutral' && <Meh size={12} />}
                                {post.sentimentType === 'negative' && <Frown size={12} />}
                                {post.sentimentType.toUpperCase()}
                              </span>
                              <span className="vibe-score-raw">
                                ({post.sentimentScore > 0 ? `+${post.sentimentScore}` : post.sentimentScore})
                              </span>
                            </div>
                          </td>
                          <td className="col-metrics">
                            <div className="engagement-cell">
                              <span className="stat-item" title="Upvotes">
                                <Flame size={12} className="icon-orange" /> {post.score}
                              </span>
                              <span className="stat-item" title="Comments">
                                <MessageSquare size={12} className="icon-blue" /> {post.num_comments}
                              </span>
                            </div>
                          </td>
                          <td className="col-actions">
                            <a 
                              href={post.permalink} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="action-link"
                            >
                              <ExternalLink size={14} />
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="no-results">
                  <LayoutGrid size={32} />
                  <p>No posts matched your filters or search query.</p>
                </div>
              )}
            </div>

          </div>
        )}
      </main>
    </div>
  );
}

export default App;
