import React, { useState } from 'react';

const Impact = () => {
  const [timeRange, setTimeRange] = useState('month');

  const stats = {
    foodsShared: 12,
    foodsReceived: 8,
    carbonSaved: 24.5,
    impactScore: 85,
    mealsProvided: 20,
    peopleHelped: 15,
    streakDays: 7
  };

  const achievements = [
    { id: 1, title: 'First Share', icon: '🎉', unlocked: true, date: 'Oct 1, 2025' },
    { id: 2, title: '10 Shares', icon: '🔟', unlocked: true, date: 'Oct 15, 2025' },
    { id: 3, title: 'Carbon Saver', icon: '🌍', unlocked: true, date: 'Oct 20, 2025' },
    { id: 4, title: 'Weekly Streak', icon: '🔥', unlocked: true, date: 'Oct 22, 2025' },
    { id: 5, title: '25 Shares', icon: '⭐', unlocked: false, progress: 48 },
    { id: 6, title: 'Monthly Champion', icon: '👑', unlocked: false, progress: 60 }
  ];

  const recentActivity = [
    { id: 1, type: 'shared', item: 'Fresh Biryani', date: 'Today', impact: '1.5kg CO₂' },
    { id: 2, type: 'received', item: 'Bread & Pastries', date: 'Yesterday', impact: '0.8kg CO₂' },
    { id: 3, type: 'shared', item: 'Mixed Vegetables', date: '2 days ago', impact: '2kg CO₂' },
    { id: 4, type: 'shared', item: 'Pizza Slices', date: '3 days ago', impact: '1.2kg CO₂' },
    { id: 5, type: 'received', item: 'Fruit Basket', date: '4 days ago', impact: '1kg CO₂' }
  ];

  const milestones = [
    { value: 25, label: 'Next Goal', icon: '🎯', current: stats.foodsShared, color: '#21808D' },
    { value: 50, label: 'Carbon Hero', icon: '🌱', current: stats.carbonSaved, color: '#4CAF50' },
    { value: 100, label: 'Impact Master', icon: '👑', current: stats.impactScore, color: '#FF9800' }
  ];

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>📊 My Impact</h1>
          <p style={styles.subtitle}>Track your contribution to reducing food waste</p>
        </div>
        <select
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
          style={styles.timeSelect}
        >
          <option value="week">This Week</option>
          <option value="month">This Month</option>
          <option value="year">This Year</option>
          <option value="all">All Time</option>
        </select>
      </div>

      <div style={styles.scoreCard}>
        <div style={styles.scoreLeft}>
          <div style={styles.scoreBadge}>
            <div style={styles.scoreValue}>{stats.impactScore}</div>
            <div style={styles.scoreLabel}>Impact Score</div>
          </div>
          <div style={styles.scoreDescription}>
            You're in the top 15% of contributors! Keep up the great work 🌟
          </div>
        </div>
        <div style={styles.scoreRight}>
          <div style={styles.streakBadge}>
            <div style={styles.streakValue}>🔥 {stats.streakDays}</div>
            <div style={styles.streakLabel}>Day Streak</div>
          </div>
        </div>
      </div>

      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, background: 'rgba(76, 175, 80, 0.1)'}}>
            <span style={{fontSize: '24px'}}>📦</span>
          </div>
          <div>
            <div style={styles.statValue}>{stats.foodsShared}</div>
            <div style={styles.statLabel}>Foods Shared</div>
            <div style={styles.statTrend}>↑ 20% from last month</div>
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={{...styles.statIcon, background: 'rgba(33, 128, 141, 0.1)'}}>
            <span style={{fontSize: '24px'}}>📦</span>
          </div>
          <div>
            <div style={styles.statValue}>{stats.foodsReceived}</div>
            <div style={styles.statLabel}>Foods Received</div>
            <div style={styles.statTrend}>↑ 14% from last month</div>
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={{...styles.statIcon, background: 'rgba(255, 152, 0, 0.1)'}}>
            <span style={{fontSize: '24px'}}>🌱</span>
          </div>
          <div>
            <div style={styles.statValue}>{stats.carbonSaved}kg</div>
            <div style={styles.statLabel}>Carbon Saved</div>
            <div style={styles.statTrend}>↑ 18% from last month</div>
          </div>
        </div>

        <div style={styles.statCard}>
          <div style={{...styles.statIcon, background: 'rgba(156, 39, 176, 0.1)'}}>
            <span style={{fontSize: '24px'}}>👥</span>
          </div>
          <div>
            <div style={styles.statValue}>{stats.peopleHelped}</div>
            <div style={styles.statLabel}>People Helped</div>
            <div style={styles.statTrend}>↑ 25% from last month</div>
          </div>
        </div>
      </div>

      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>
          🎯 Milestones
        </h2>
        <div style={styles.milestones}>
          {milestones.map((milestone, index) => (
            <div key={index} style={styles.milestone}>
              <div style={styles.milestoneHeader}>
                <span style={styles.milestoneIcon}>{milestone.icon}</span>
                <span style={styles.milestoneLabel}>{milestone.label}</span>
                <span style={styles.milestoneProgress}>
                  {milestone.current}/{milestone.value}
                </span>
              </div>
              <div style={styles.progressBar}>
                <div
                  style={{
                    ...styles.progressFill,
                    width: `${(milestone.current / milestone.value) * 100}%`,
                    background: milestone.color
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>
          🏆 Achievements
        </h2>
        <div style={styles.achievements}>
          {achievements.map(achievement => (
            <div
              key={achievement.id}
              style={{
                ...styles.achievement,
                ...(achievement.unlocked ? {} : styles.achievementLocked)
              }}
            >
              <div style={styles.achievementIcon}>{achievement.icon}</div>
              <div style={styles.achievementTitle}>{achievement.title}</div>
              {achievement.unlocked ? (
                <div style={styles.achievementDate}>{achievement.date}</div>
              ) : (
                <div style={styles.achievementProgress}>
                  {achievement.progress}% complete
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>
          📅 Recent Activity
        </h2>
        <div style={styles.activity}>
          {recentActivity.map(activity => (
            <div key={activity.id} style={styles.activityItem}>
              <div style={styles.activityIcon}>
                {activity.type === 'shared' ? '📤' : '📥'}
              </div>
              <div style={styles.activityContent}>
                <div style={styles.activityTitle}>
                  {activity.type === 'shared' ? 'Shared' : 'Received'}: {activity.item}
                </div>
                <div style={styles.activityMeta}>
                  <span>{activity.date}</span>
                  <span>•</span>
                  <span style={styles.activityImpact}>🌱 {activity.impact}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={styles.environmentCard}>
        <h3 style={styles.environmentTitle}>🌍 Your Environmental Impact</h3>
        <p style={styles.environmentText}>
          By saving <strong>{stats.carbonSaved}kg of CO₂</strong>, you've made an impact equivalent to:
        </p>
        <div style={styles.environmentStats}>
          <div style={styles.environmentStat}>
            <div style={styles.environmentIcon}>🚗</div>
            <div style={styles.environmentValue}>122 km</div>
            <div style={styles.environmentLabel}>Car driving avoided</div>
          </div>
          <div style={styles.environmentStat}>
            <div style={styles.environmentIcon}>🌳</div>
            <div style={styles.environmentValue}>3.5</div>
            <div style={styles.environmentLabel}>Trees planted equivalent</div>
          </div>
          <div style={styles.environmentStat}>
            <div style={styles.environmentIcon}>💡</div>
            <div style={styles.environmentValue}>245 hrs</div>
            <div style={styles.environmentLabel}>LED bulb usage</div>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '24px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'start',
    marginBottom: '24px'
  },
  title: {
    fontSize: '32px',
    fontWeight: '600',
    color: '#134252',
    margin: '0 0 4px 0'
  },
  subtitle: {
    fontSize: '16px',
    color: '#626C71',
    margin: 0
  },
  timeSelect: {
    padding: '10px 16px',
    border: '1px solid rgba(94,82,64,0.2)',
    borderRadius: '8px',
    fontSize: '14px',
    fontFamily: 'inherit',
    cursor: 'pointer',
    background: 'white'
  },
  scoreCard: {
    background: 'linear-gradient(135deg, #4CAF50, #21808D)',
    borderRadius: '16px',
    padding: '32px',
    marginBottom: '24px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    color: 'white',
    boxShadow: '0 4px 12px rgba(33, 128, 141, 0.2)'
  },
  scoreLeft: {
    flex: 1
  },
  scoreBadge: {
    marginBottom: '16px'
  },
  scoreValue: {
    fontSize: '64px',
    fontWeight: '700',
    lineHeight: 1
  },
  scoreLabel: {
    fontSize: '18px',
    opacity: 0.9
  },
  scoreDescription: {
    fontSize: '16px',
    opacity: 0.95,
    maxWidth: '400px'
  },
  scoreRight: {
    textAlign: 'center'
  },
  streakBadge: {
    background: 'rgba(255,255,255,0.2)',
    borderRadius: '16px',
    padding: '24px',
    backdropFilter: 'blur(10px)'
  },
  streakValue: {
    fontSize: '36px',
    fontWeight: '600',
    marginBottom: '8px'
  },
  streakLabel: {
    fontSize: '14px',
    opacity: 0.9
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '16px',
    marginBottom: '32px'
  },
  statCard: {
    background: 'white',
    borderRadius: '12px',
    padding: '20px',
    display: 'flex',
    gap: '16px',
    alignItems: 'center',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
    border: '1px solid rgba(94,82,64,0.12)'
  },
  statIcon: {
    width: '56px',
    height: '56px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  statValue: {
    fontSize: '28px',
    fontWeight: '600',
    color: '#134252',
    marginBottom: '4px'
  },
  statLabel: {
    fontSize: '14px',
    color: '#626C71',
    marginBottom: '4px'
  },
  statTrend: {
    fontSize: '12px',
    color: '#4CAF50',
    fontWeight: '500'
  },
  section: {
    marginBottom: '32px'
  },
  sectionTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#134252',
    marginBottom: '16px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  milestones: {
    background: 'white',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
    border: '1px solid rgba(94,82,64,0.12)'
  },
  milestone: {
    marginBottom: '20px'
  },
  milestoneHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '8px',
    fontSize: '14px'
  },
  milestoneIcon: {
    fontSize: '20px'
  },
  milestoneLabel: {
    flex: 1,
    fontWeight: '500',
    color: '#134252'
  },
  milestoneProgress: {
    fontSize: '13px',
    color: '#626C71',
    fontWeight: '500'
  },
  progressBar: {
    height: '8px',
    background: 'rgba(94,82,64,0.1)',
    borderRadius: '4px',
    overflow: 'hidden'
  },
  progressFill: {
    height: '100%',
    borderRadius: '4px',
    transition: 'width 0.3s ease'
  },
  achievements: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
    gap: '16px'
  },
  achievement: {
    background: 'white',
    borderRadius: '12px',
    padding: '20px',
    textAlign: 'center',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
    border: '2px solid #21808D'
  },
  achievementLocked: {
    opacity: 0.5,
    border: '2px solid rgba(94,82,64,0.2)'
  },
  achievementIcon: {
    fontSize: '40px',
    marginBottom: '8px'
  },
  achievementTitle: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#134252',
    marginBottom: '4px'
  },
  achievementDate: {
    fontSize: '12px',
    color: '#626C71'
  },
  achievementProgress: {
    fontSize: '12px',
    color: '#21808D',
    fontWeight: '500'
  },
  activity: {
    background: 'white',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
    border: '1px solid rgba(94,82,64,0.12)'
  },
  activityItem: {
    display: 'flex',
    gap: '16px',
    padding: '16px 0',
    borderBottom: '1px solid rgba(94,82,64,0.08)'
  },
  activityIcon: {
    fontSize: '24px',
    width: '40px',
    height: '40px',
    background: 'rgba(33, 128, 141, 0.1)',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  activityContent: {
    flex: 1
  },
  activityTitle: {
    fontSize: '15px',
    fontWeight: '500',
    color: '#134252',
    marginBottom: '4px'
  },
  activityMeta: {
    fontSize: '13px',
    color: '#626C71',
    display: 'flex',
    gap: '8px'
  },
  activityImpact: {
    color: '#4CAF50',
    fontWeight: '500'
  },
  environmentCard: {
    background: 'linear-gradient(135deg, rgba(76, 175, 80, 0.1), rgba(33, 128, 141, 0.1))',
    borderRadius: '12px',
    padding: '24px',
    border: '1px solid rgba(76, 175, 80, 0.2)'
  },
  environmentTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#134252',
    marginBottom: '12px'
  },
  environmentText: {
    fontSize: '15px',
    color: '#626C71',
    marginBottom: '20px',
    lineHeight: '1.6'
  },
  environmentStats: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '20px'
  },
  environmentStat: {
    textAlign: 'center'
  },
  environmentIcon: {
    fontSize: '32px',
    marginBottom: '8px'
  },
  environmentValue: {
    fontSize: '24px',
    fontWeight: '600',
    color: '#4CAF50',
    marginBottom: '4px'
  },
  environmentLabel: {
    fontSize: '13px',
    color: '#626C71'
  }
};

export default Impact;
