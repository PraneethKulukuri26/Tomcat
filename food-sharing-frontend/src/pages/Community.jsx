import React, { useState } from 'react';

const Community = () => {
  const [activeTab, setActiveTab] = useState('feed');
  const [posts, setPosts] = useState([
    {
      id: 1,
      author: { name: 'Ramesh Kumar', avatar: 'R', badge: 'Top Donor' },
      time: '2 hours ago',
      content: 'Just shared 5kg of fresh vegetables with 3 families in my neighborhood! 🥬🥕 Every small action counts in reducing food waste.',
      likes: 24,
      comments: 5,
      shares: 3,
      image: '🥗',
      impact: '2.5kg CO₂ saved'
    },
    {
      id: 2,
      author: { name: 'Priya Sharma', avatar: 'P', badge: 'Community Champion' },
      time: '5 hours ago',
      content: 'Organized a community food drive today! Collected surplus food from 10 restaurants and distributed to those in need. Together we can make a difference! 💚',
      likes: 48,
      comments: 12,
      shares: 8,
      image: '🍲',
      impact: '15kg CO₂ saved'
    },
    {
      id: 3,
      author: { name: 'Sarah Martinez', avatar: 'S', badge: 'Active Member' },
      time: '1 day ago',
      content: 'Reached my milestone of 50 food shares! Thank you FoodShare community for making this journey meaningful. 🎉',
      likes: 67,
      comments: 18,
      shares: 5,
      image: '🎊',
      impact: 'Milestone Achievement'
    }
  ]);

  const leaderboard = [
    { rank: 1, name: 'Krishna Reddy', avatar: 'K', shares: 127, impact: '63.5kg', badge: '👑' },
    { rank: 2, name: 'Anand Patel', avatar: 'A', shares: 98, impact: '49kg', badge: '🥈' },
    { rank: 3, name: 'Maria Lopez', avatar: 'M', shares: 85, impact: '42.5kg', badge: '🥉' },
    { rank: 4, name: 'Vijay Tiwari', avatar: 'V', shares: 72, impact: '36kg', badge: '⭐' },
    { rank: 5, name: 'Sarah Martinez', avatar: 'S', shares: 50, impact: '25kg', badge: '⭐' }
  ];

  const events = [
    {
      id: 1,
      title: 'Community Food Drive',
      date: 'Oct 28, 2025',
      time: '10:00 AM',
      location: 'Gandhi Nagar Community Center',
      attendees: 24,
      organizer: 'FoodShare Team',
      icon: '🤝'
    },
    {
      id: 2,
      title: 'Food Waste Awareness Workshop',
      date: 'Nov 2, 2025',
      time: '3:00 PM',
      location: 'MG Road Library',
      attendees: 15,
      organizer: 'Sarah Martinez',
      icon: '📚'
    },
    {
      id: 3,
      title: 'Cooking with Leftovers Class',
      date: 'Nov 5, 2025',
      time: '5:00 PM',
      location: 'Koramangala Kitchen',
      attendees: 12,
      organizer: 'Chef Ramesh',
      icon: '👨‍🍳'
    }
  ];

  const handleLike = (postId) => {
    setPosts(posts.map(post =>
      post.id === postId ? { ...post, likes: post.likes + 1 } : post
    ));
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>👥 Community</h1>
        <button style={styles.createPostBtn}>
          🔗 Share Your Story
        </button>
      </div>

      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>👥</div>
          <div>
            <div style={styles.statValue}>2,547</div>
            <div style={styles.statLabel}>Active Members</div>
          </div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>🍽️</div>
          <div>
            <div style={styles.statValue}>8,932</div>
            <div style={styles.statLabel}>Food Items Shared</div>
          </div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>🌍</div>
          <div>
            <div style={styles.statValue}>4,466kg</div>
            <div style={styles.statLabel}>CO₂ Saved</div>
          </div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>❤️</div>
          <div>
            <div style={styles.statValue}>12,450</div>
            <div style={styles.statLabel}>Meals Distributed</div>
          </div>
        </div>
      </div>

      <div style={styles.tabs}>
        <button
          onClick={() => setActiveTab('feed')}
          style={{
            ...styles.tab,
            ...(activeTab === 'feed' ? styles.tabActive : {})
          }}
        >
          💬 Feed
        </button>
        <button
          onClick={() => setActiveTab('leaderboard')}
          style={{
            ...styles.tab,
            ...(activeTab === 'leaderboard' ? styles.tabActive : {})
          }}
        >
          📈 Leaderboard
        </button>
        <button
          onClick={() => setActiveTab('events')}
          style={{
            ...styles.tab,
            ...(activeTab === 'events' ? styles.tabActive : {})
          }}
        >
          📅 Events
        </button>
      </div>

      <div style={styles.content}>
        {activeTab === 'feed' && (
          <div style={styles.feed}>
            {posts.map(post => (
              <div key={post.id} style={styles.post}>
                <div style={styles.postHeader}>
                  <div style={styles.authorInfo}>
                    <div style={styles.avatar}>{post.author.avatar}</div>
                    <div>
                      <div style={styles.authorName}>
                        {post.author.name}
                        <span style={styles.badge}>{post.author.badge}</span>
                      </div>
                      <div style={styles.postTime}>{post.time}</div>
                    </div>
                  </div>
                </div>

                <div style={styles.postContent}>{post.content}</div>

                <div style={styles.postImage}>{post.image}</div>

                <div style={styles.impactBadge}>
                  🌱 {post.impact}
                </div>

                <div style={styles.postActions}>
                  <button
                    onClick={() => handleLike(post.id)}
                    style={styles.actionBtn}
                  >
                    ❤️ {post.likes}
                  </button>
                  <button style={styles.actionBtn}>
                    💬 {post.comments}
                  </button>
                  <button style={styles.actionBtn}>
                    🔗 {post.shares}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'leaderboard' && (
          <div style={styles.leaderboard}>
            <div style={styles.leaderboardHeader}>
              <span style={{fontSize: '24px'}}>🏆</span>
              <h2 style={styles.leaderboardTitle}>Top Contributors This Month</h2>
            </div>
            {leaderboard.map(user => (
              <div key={user.rank} style={styles.leaderItem}>
                <div style={styles.leaderRank}>
                  <span style={styles.rankBadge}>{user.badge}</span>
                  <span style={styles.rankNumber}>#{user.rank}</span>
                </div>
                <div style={styles.avatar}>{user.avatar}</div>
                <div style={styles.leaderInfo}>
                  <div style={styles.leaderName}>{user.name}</div>
                  <div style={styles.leaderStats}>
                    {user.shares} shares • {user.impact} CO₂ saved
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'events' && (
          <div style={styles.events}>
            {events.map(event => (
              <div key={event.id} style={styles.eventCard}>
                <div style={styles.eventIcon}>{event.icon}</div>
                <div style={styles.eventContent}>
                  <h3 style={styles.eventTitle}>{event.title}</h3>
                  <div style={styles.eventDetails}>
                    <div style={styles.eventDetail}>
                      📅 {event.date} at {event.time}
                    </div>
                    <div style={styles.eventDetail}>
                      📍 {event.location}
                    </div>
                    <div style={styles.eventDetail}>
                      👥 {event.attendees} attending
                    </div>
                    <div style={styles.eventDetail}>
                      👤 Organized by {event.organizer}
                    </div>
                  </div>
                  <button style={styles.joinBtn}>Join Event</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1000px',
    margin: '0 auto',
    padding: '24px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px'
  },
  title: {
    fontSize: '32px',
    fontWeight: '600',
    color: '#134252',
    margin: 0
  },
  createPostBtn: {
    padding: '12px 24px',
    background: '#21808D',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px',
    marginBottom: '24px'
  },
  statCard: {
    background: 'white',
    padding: '20px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
    border: '1px solid rgba(94,82,64,0.12)'
  },
  statIcon: {
    fontSize: '32px'
  },
  statValue: {
    fontSize: '24px',
    fontWeight: '600',
    color: '#134252'
  },
  statLabel: {
    fontSize: '13px',
    color: '#626C71'
  },
  tabs: {
    display: 'flex',
    gap: '8px',
    marginBottom: '24px',
    borderBottom: '2px solid rgba(94,82,64,0.12)'
  },
  tab: {
    padding: '12px 20px',
    background: 'transparent',
    border: 'none',
    borderBottom: '2px solid transparent',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: '#626C71',
    marginBottom: '-2px',
    fontFamily: 'inherit'
  },
  tabActive: {
    color: '#21808D',
    borderBottomColor: '#21808D'
  },
  content: {
    minHeight: '400px'
  },
  feed: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  post: {
    background: 'white',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
    border: '1px solid rgba(94,82,64,0.12)'
  },
  postHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '16px'
  },
  authorInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  avatar: {
    width: '48px',
    height: '48px',
    borderRadius: '50%',
    background: '#21808D',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '18px',
    fontWeight: '600'
  },
  authorName: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#134252',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  badge: {
    padding: '2px 8px',
    background: 'rgba(33, 128, 141, 0.1)',
    borderRadius: '12px',
    fontSize: '11px',
    fontWeight: '500',
    color: '#21808D'
  },
  postTime: {
    fontSize: '13px',
    color: '#626C71'
  },
  postContent: {
    fontSize: '15px',
    lineHeight: '1.6',
    color: '#134252',
    marginBottom: '16px'
  },
  postImage: {
    width: '100%',
    height: '200px',
    background: 'linear-gradient(135deg, #4CAF50, #21808D)',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '80px',
    marginBottom: '12px'
  },
  impactBadge: {
    display: 'inline-block',
    padding: '6px 12px',
    background: 'rgba(76, 175, 80, 0.1)',
    color: '#4CAF50',
    borderRadius: '16px',
    fontSize: '13px',
    fontWeight: '500',
    marginBottom: '16px'
  },
  postActions: {
    display: 'flex',
    gap: '16px',
    paddingTop: '16px',
    borderTop: '1px solid rgba(94,82,64,0.12)'
  },
  actionBtn: {
    padding: '8px 16px',
    background: 'transparent',
    border: '1px solid rgba(94,82,64,0.2)',
    borderRadius: '8px',
    fontSize: '14px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    color: '#626C71',
    fontFamily: 'inherit',
    fontWeight: '500'
  },
  leaderboard: {
    background: 'white',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
    border: '1px solid rgba(94,82,64,0.12)'
  },
  leaderboardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '24px',
    paddingBottom: '16px',
    borderBottom: '2px solid rgba(94,82,64,0.12)'
  },
  leaderboardTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#134252',
    margin: 0
  },
  leaderItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '16px',
    borderRadius: '8px',
    marginBottom: '12px',
    background: 'rgba(33, 128, 141, 0.03)',
    border: '1px solid rgba(33, 128, 141, 0.1)'
  },
  leaderRank: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
    minWidth: '50px'
  },
  rankBadge: {
    fontSize: '24px'
  },
  rankNumber: {
    fontSize: '12px',
    fontWeight: '600',
    color: '#626C71'
  },
  leaderInfo: {
    flex: 1
  },
  leaderName: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#134252',
    marginBottom: '4px'
  },
  leaderStats: {
    fontSize: '13px',
    color: '#626C71'
  },
  events: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  eventCard: {
    background: 'white',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
    border: '1px solid rgba(94,82,64,0.12)',
    display: 'flex',
    gap: '20px'
  },
  eventIcon: {
    fontSize: '48px',
    width: '80px',
    height: '80px',
    background: 'rgba(33, 128, 141, 0.1)',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  eventContent: {
    flex: 1
  },
  eventTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#134252',
    marginBottom: '12px'
  },
  eventDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    marginBottom: '16px'
  },
  eventDetail: {
    fontSize: '14px',
    color: '#626C71',
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  },
  joinBtn: {
    padding: '10px 24px',
    background: '#21808D',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer'
  }
};

export default Community;
