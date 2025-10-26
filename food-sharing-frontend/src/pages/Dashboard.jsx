import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const stats = {
    foodsShared: 12,
    foodsReceived: 8,
    carbonSaved: 24.5,
    impactScore: 85
  };

  const quickActions = [
    {
      title: 'Share Food',
      description: 'List surplus items',
      icon: '➕',
      color: '#4CAF50',
      bgColor: 'rgba(76, 175, 80, 0.1)',
      action: () => navigate('/share-food')
    },
    {
      title: 'Find Food',
      description: 'Browse available items',
      icon: '🔍',
      color: '#21808D',
      bgColor: 'rgba(33, 128, 141, 0.1)',
      action: () => navigate('/browse')
    },
    {
      title: 'View Impact',
      description: 'Track contribution',
      icon: '🔥',
      color: '#FF9800',
      bgColor: 'rgba(255, 152, 0, 0.1)',
      action: () => navigate('/impact')
    },
    {
      title: 'Community',
      description: 'Connect with others',
      icon: '👥',
      color: '#9C27B0',
      bgColor: 'rgba(156, 39, 176, 0.1)',
      action: () => navigate('/community')
    }
  ];

  const availableFood = [
    {
      id: 1,
      title: 'Pizza Slices',
      freshness: '95% Fresh',
      distance: '0.8 km',
      image: '🍕',
      color: '#4CAF50'
    },
    {
      id: 2,
      title: 'Fruit Basket',
      freshness: '88% Fresh',
      distance: '1.2 km',
      image: '🍎',
      color: '#FF9800'
    },
    {
      id: 3,
      title: 'Rice & Dal',
      freshness: '92% Fresh',
      distance: '0.5 km',
      image: '🍚',
      color: '#21808D'
    }
  ];

  return (
    <div style={styles.container}>
      {/* Welcome Header - Right against sidebar */}
      <div style={styles.welcomeHeader}>
        <div>
          <h1 style={styles.welcomeTitle}>Welcome back! 👋</h1>
          <p style={styles.welcomeSubtitle}>Continue your journey of reducing food waste</p>
        </div>
        <button style={styles.refreshBtn} onClick={() => window.location.reload()}>
          🔄
        </button>
      </div>

      {/* Stats Section */}
      <div style={styles.statsSection}>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>🍽️</div>
          <div>
            <div style={styles.statValue}>{stats.foodsShared}</div>
            <div style={styles.statLabel}>Foods Shared</div>
            <div style={styles.statSubtext}>Items donated</div>
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statIcon}>📍</div>
          <div>
            <div style={styles.statValue}>{stats.foodsReceived}</div>
            <div style={styles.statLabel}>Foods Received</div>
            <div style={styles.statSubtext}>Items claimed</div>
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statIcon}>🔥</div>
          <div>
            <div style={styles.statValue}>{stats.carbonSaved}kg</div>
            <div style={styles.statLabel}>Carbon Saved</div>
            <div style={styles.statSubtext}>CO₂ equivalent</div>
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={styles.statIcon}>📈</div>
          <div>
            <div style={styles.statValue}>{stats.impactScore}</div>
            <div style={styles.statLabel}>Impact Score</div>
            <div style={styles.statSubtext}>Sustainability rating</div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={styles.contentSection}>
        <h2 style={styles.sectionTitle}>Quick Actions</h2>
        <div style={styles.quickActionsGrid}>
          {quickActions.map((action, index) => (
            <div
              key={index}
              style={{
                ...styles.quickActionCard,
                background: action.bgColor
              }}
              onClick={action.action}
            >
              <div style={{
                ...styles.quickActionIcon,
                background: action.color
              }}>
                {action.icon}
              </div>
              <div style={styles.quickActionContent}>
                <div style={styles.quickActionTitle}>{action.title}</div>
                <div style={styles.quickActionDesc}>{action.description}</div>
              </div>
              <div style={{...styles.quickActionArrow, color: action.color}}>→</div>
            </div>
          ))}
        </div>
      </div>

      {/* Available Food */}
      <div style={styles.contentSection}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Available Food Near You</h2>
          <span style={styles.availableBadge}>3 items available</span>
        </div>
        <div style={styles.foodGrid}>
          {availableFood.map((food) => (
            <div key={food.id} style={styles.foodCard} onClick={() => navigate('/browse')}>
              <div style={styles.freshnessBadge}>{food.freshness}</div>
              <div style={{...styles.foodImage, background: food.color}}>
                {food.image}
              </div>
              <div style={styles.foodInfo}>
                <div style={styles.foodTitle}>{food.title}</div>
                <div style={styles.foodDistance}>📍 {food.distance}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    width: '100%',
    minHeight: '100vh',
    background: '#f5f5f5',
    margin: 0,
    padding: 0,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  },
  welcomeHeader: {
    background: 'white',
    padding: '24px 32px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid #e0e0e0',
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
  },
  welcomeTitle: {
    fontSize: '32px',
    fontWeight: '600',
    color: '#1f2121',
    margin: '0 0 4px 0',
    letterSpacing: '-0.5px'
  },
  welcomeSubtitle: {
    fontSize: '16px',
    color: '#626C71',
    margin: 0
  },
  refreshBtn: {
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    border: '1px solid #e0e0e0',
    background: 'white',
    fontSize: '20px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s'
  },
  statsSection: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: '24px',
    padding: '32px',
    background: 'white',
    borderBottom: '1px solid #e0e0e0'
  },
  statCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '24px',
    background: '#fafafa',
    borderRadius: '12px',
    border: '1px solid #e8e8e8',
    transition: 'transform 0.2s, box-shadow 0.2s'
  },
  statIcon: {
    fontSize: '36px',
    width: '64px',
    height: '64px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'white',
    borderRadius: '12px',
    flexShrink: 0
  },
  statValue: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#1f2121',
    marginBottom: '2px',
    lineHeight: 1
  },
  statLabel: {
    fontSize: '15px',
    fontWeight: '600',
    color: '#1f2121',
    marginBottom: '2px'
  },
  statSubtext: {
    fontSize: '13px',
    color: '#626C71'
  },
  contentSection: {
    padding: '32px',
    background: 'white',
    marginTop: '1px'
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px'
  },
  sectionTitle: {
    fontSize: '24px',
    fontWeight: '600',
    color: '#1f2121',
    margin: '0 0 24px 0'
  },
  availableBadge: {
    padding: '8px 16px',
    background: 'rgba(76, 175, 80, 0.1)',
    color: '#4CAF50',
    borderRadius: '20px',
    fontSize: '14px',
    fontWeight: '600'
  },
  quickActionsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '20px'
  },
  quickActionCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '24px',
    borderRadius: '12px',
    border: '1px solid rgba(0,0,0,0.06)',
    cursor: 'pointer',
    transition: 'all 0.2s',
    position: 'relative'
  },
  quickActionIcon: {
    width: '56px',
    height: '56px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '28px',
    color: 'white',
    flexShrink: 0
  },
  quickActionContent: {
    flex: 1
  },
  quickActionTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#1f2121',
    marginBottom: '4px'
  },
  quickActionDesc: {
    fontSize: '14px',
    color: '#626C71'
  },
  quickActionArrow: {
    fontSize: '24px',
    fontWeight: '700'
  },
  foodGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '24px'
  },
  foodCard: {
    position: 'relative',
    background: 'white',
    borderRadius: '16px',
    overflow: 'hidden',
    border: '1px solid #e0e0e0',
    cursor: 'pointer',
    transition: 'transform 0.2s, box-shadow 0.2s'
  },
  freshnessBadge: {
    position: 'absolute',
    top: '16px',
    right: '16px',
    background: 'rgba(76, 175, 80, 0.95)',
    color: 'white',
    padding: '8px 14px',
    borderRadius: '20px',
    fontSize: '13px',
    fontWeight: '600',
    zIndex: 1,
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
  },
  foodImage: {
    height: '200px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '72px'
  },
  foodInfo: {
    padding: '20px'
  },
  foodTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#1f2121',
    marginBottom: '8px'
  },
  foodDistance: {
    fontSize: '15px',
    color: '#626C71',
    fontWeight: '500'
  }
};

export default Dashboard;
