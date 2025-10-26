import React, { useState, useEffect } from 'react';

const Profile = () => {
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    bio: '',
    dietaryPreferences: [],
    notificationsEnabled: true,
    emailNotifications: true
  });

  const [stats, setStats] = useState({
    foodsShared: 0,
    foodsReceived: 0,
    carbonSaved: 0,
    impactScore: 0
  });

  const dietaryOptions = [
    { id: 'vegetarian', label: 'Vegetarian', icon: '🥗' },
    { id: 'vegan', label: 'Vegan', icon: '🌱' },
    { id: 'gluten-free', label: 'Gluten-Free', icon: '🌾' },
    { id: 'dairy-free', label: 'Dairy-Free', icon: '🥛' },
    { id: 'nut-free', label: 'Nut-Free', icon: '🥜' },
    { id: 'halal', label: 'Halal', icon: '☪️' }
  ];

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      setLoading(true);
      
      // Get user from localStorage (set during login/register)
      const storedUser = localStorage.getItem('user');
      console.log('Stored user data:', storedUser);
      const token = localStorage.getItem('token');
      
      if (!storedUser || !token) {
        // Redirect to login if not authenticated
        //window.location.href = '/login';
        
        //console.log('Loaded user from storage:', userData);
        //return;
      }

      const userData = JSON.parse(storedUser);

      setFormData({
            name: profileData.name || userData.name || '',
            email: profileData.email || userData.email || '',
            phone: profileData.phone || '',
            address: profileData.address || '',
            bio: profileData.bio || '',
            dietaryPreferences: profileData.dietaryPreferences || [],
            notificationsEnabled: profileData.notificationsEnabled !== false,
            emailNotifications: profileData.emailNotifications !== false
          });
      
      // Fetch additional profile data from API if needed
      try {
        // const response = await fetch('http://localhost:8000/api/profile', {
        //   headers: {
        //     'Authorization': `Bearer ${token}`,
        //     'Content-Type': 'application/json'
        //   }
        // });
        
        // if (response.ok) {
        //   const profileData = await response.json();
        //   setUser(profileData);
        //   setFormData({
        //     name: profileData.name || userData.name || '',
        //     email: profileData.email || userData.email || '',
        //     phone: profileData.phone || '',
        //     address: profileData.address || '',
        //     bio: profileData.bio || '',
        //     dietaryPreferences: profileData.dietaryPreferences || [],
        //     notificationsEnabled: profileData.notificationsEnabled !== false,
        //     emailNotifications: profileData.emailNotifications !== false
        //   });
        //   setStats(profileData.stats || {
        //     foodsShared: 0,
        //     foodsReceived: 0,
        //     carbonSaved: 0,
        //     impactScore: 0
        //   });
        // } else {
        //   // Use stored user data if API fails
        //   setUser(userData);
        //   setFormData({
        //     name: userData.name || '',
        //     email: userData.email || '',
        //     phone: userData.phone || '',
        //     address: userData.address || '',
        //     bio: '',
        //     dietaryPreferences: [],
        //     notificationsEnabled: true,
        //     emailNotifications: true
        //   });
        // }
      } catch (apiError) {
        console.log('Using stored user data:', apiError);
        // Use stored user data
        setUser(userData);
        setFormData({
          name: userData.name || userData.username || '',
          email: userData.email || '',
          phone: userData.phone || '',
          address: userData.address || '',
          bio: '',
          dietaryPreferences: [],
          notificationsEnabled: true,
          emailNotifications: true
        });
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      alert('Error loading profile. Please login again.');
      window.location.href = '/login';
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleDietaryToggle = (dietId) => {
    setFormData(prev => ({
      ...prev,
      dietaryPreferences: prev.dietaryPreferences.includes(dietId)
        ? prev.dietaryPreferences.filter(d => d !== dietId)
        : [...prev.dietaryPreferences, dietId]
    }));
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch('http://localhost:8000/api/profile', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        const updatedUser = await response.json();
        setUser(updatedUser);
        // Update localStorage
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setIsEditing(false);
        alert('✅ Profile updated successfully!');
      } else {
        throw new Error('Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile. Please try again.');
    }
  };

  const handleLogout = () => {
    if (confirm('Are you sure you want to logout?')) {
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
  };

  const getInitials = (name) => {
    if (!name) return '?';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.loader}>🔄</div>
        <div>Loading profile...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div style={styles.errorContainer}>
        <div style={styles.errorIcon}>⚠️</div>
        <h2>Not Authenticated</h2>
        <p>Please login to view your profile</p>
        <button style={styles.loginBtn} onClick={() => window.location.href = '/login'}>
          Go to Login
        </button>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.title}>👤 My Profile</h1>
        <div style={styles.headerActions}>
          {isEditing ? (
            <>
              <button style={styles.cancelBtn} onClick={() => setIsEditing(false)}>
                Cancel
              </button>
              <button style={styles.saveBtn} onClick={handleSave}>
                💾 Save Changes
              </button>
            </>
          ) : (
            <button style={styles.editBtn} onClick={() => setIsEditing(true)}>
              ✏️ Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* Profile Card */}
      <div style={styles.profileCard}>
        <div style={styles.avatarSection}>
          <div style={styles.avatarLarge}>
            {getInitials(formData.name || user.username)}
          </div>
          <div style={styles.userInfo}>
            <h2 style={styles.userName}>
              {formData.name || user.username || 'User'}
            </h2>
            <p style={styles.userRole}>
              {user.role === 'donor' ? '🎁 Donor' : '🍽️ Receiver'} • Member since {new Date(user.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
            </p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>📤</div>
          <div style={styles.statValue}>{stats.foodsShared || 0}</div>
          <div style={styles.statLabel}>Foods Shared</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>📥</div>
          <div style={styles.statValue}>{stats.foodsReceived || 0}</div>
          <div style={styles.statLabel}>Foods Received</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>🌱</div>
          <div style={styles.statValue}>{stats.carbonSaved || 0}kg</div>
          <div style={styles.statLabel}>Carbon Saved</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>⭐</div>
          <div style={styles.statValue}>{stats.impactScore || 0}</div>
          <div style={styles.statLabel}>Impact Score</div>
        </div>
      </div>

      {/* Personal Information */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>📋 Personal Information</h3>
        <div style={styles.formGrid}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Full Name</label>
            {isEditing ? (
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                style={styles.input}
                placeholder="Enter your full name"
              />
            ) : (
              <div style={styles.displayValue}>{formData.name || 'Not set'}</div>
            )}
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Email Address</label>
            <div style={styles.displayValue}>{formData.email || user.email || 'Not set'}</div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Phone Number</label>
            {isEditing ? (
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                style={styles.input}
                placeholder="Enter your phone number"
              />
            ) : (
              <div style={styles.displayValue}>{formData.phone || 'Not set'}</div>
            )}
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Address</label>
            {isEditing ? (
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                style={styles.input}
                placeholder="Enter your address"
              />
            ) : (
              <div style={styles.displayValue}>{formData.address || 'Not set'}</div>
            )}
          </div>
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Bio</label>
          {isEditing ? (
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleInputChange}
              style={styles.textarea}
              placeholder="Tell us about yourself..."
              rows={3}
            />
          ) : (
            <div style={styles.displayValue}>{formData.bio || 'No bio added yet'}</div>
          )}
        </div>
      </div>

      {/* Dietary Preferences */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>🥗 Dietary Preferences</h3>
        <div style={styles.dietaryGrid}>
          {dietaryOptions.map(option => (
            <label
              key={option.id}
              style={{
                ...styles.dietaryCard,
                ...(formData.dietaryPreferences.includes(option.id) ? styles.dietaryCardActive : {}),
                cursor: isEditing ? 'pointer' : 'default',
                opacity: isEditing ? 1 : 0.8
              }}
            >
              {isEditing && (
                <input
                  type="checkbox"
                  checked={formData.dietaryPreferences.includes(option.id)}
                  onChange={() => handleDietaryToggle(option.id)}
                  style={styles.checkbox}
                />
              )}
              <span style={styles.dietaryIcon}>{option.icon}</span>
              <span style={styles.dietaryLabel}>{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Notification Settings */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>🔔 Notification Settings</h3>
        <div style={styles.settingsGroup}>
          <label style={styles.settingItem}>
            <div>
              <div style={styles.settingLabel}>Push Notifications</div>
              <div style={styles.settingDescription}>
                Receive notifications for food requests and updates
              </div>
            </div>
            <label style={styles.toggleSwitch}>
              <input
                type="checkbox"
                name="notificationsEnabled"
                checked={formData.notificationsEnabled}
                onChange={handleInputChange}
                disabled={!isEditing}
              />
              <span style={styles.toggleSlider}></span>
            </label>
          </label>

          <label style={styles.settingItem}>
            <div>
              <div style={styles.settingLabel}>Email Notifications</div>
              <div style={styles.settingDescription}>
                Get email updates about your activity
              </div>
            </div>
            <label style={styles.toggleSwitch}>
              <input
                type="checkbox"
                name="emailNotifications"
                checked={formData.emailNotifications}
                onChange={handleInputChange}
                disabled={!isEditing}
              />
              <span style={styles.toggleSlider}></span>
            </label>
          </label>
        </div>
      </div>

      {/* Actions */}
      <div style={styles.actionsSection}>
        <button style={styles.logoutBtn} onClick={handleLogout}>
          🚪 Logout
        </button>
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
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '400px',
    fontSize: '18px',
    color: '#626C71'
  },
  loader: {
    fontSize: '48px',
    marginBottom: '16px',
    animation: 'spin 2s linear infinite'
  },
  errorContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '400px',
    textAlign: 'center',
    color: '#626C71'
  },
  errorIcon: {
    fontSize: '64px',
    marginBottom: '16px'
  },
  loginBtn: {
    marginTop: '20px',
    padding: '12px 32px',
    background: '#21808D',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '500',
    cursor: 'pointer'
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
  headerActions: {
    display: 'flex',
    gap: '12px'
  },
  editBtn: {
    padding: '10px 20px',
    background: '#21808D',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer'
  },
  saveBtn: {
    padding: '10px 20px',
    background: '#4CAF50',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer'
  },
  cancelBtn: {
    padding: '10px 20px',
    background: 'transparent',
    color: '#626C71',
    border: '1px solid rgba(94,82,64,0.2)',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer'
  },
  profileCard: {
    background: 'linear-gradient(135deg, #4CAF50, #21808D)',
    borderRadius: '12px',
    padding: '32px',
    marginBottom: '24px',
    color: 'white',
    boxShadow: '0 4px 12px rgba(33, 128, 141, 0.2)'
  },
  avatarSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '24px'
  },
  avatarLarge: {
    width: '100px',
    height: '100px',
    borderRadius: '50%',
    background: 'rgba(255,255,255,0.2)',
    backdropFilter: 'blur(10px)',
    border: '3px solid rgba(255,255,255,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '36px',
    fontWeight: '700',
    color: 'white'
  },
  userInfo: {
    flex: 1
  },
  userName: {
    fontSize: '28px',
    fontWeight: '600',
    margin: '0 0 8px 0'
  },
  userRole: {
    fontSize: '16px',
    opacity: 0.9,
    margin: 0
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px',
    marginBottom: '32px'
  },
  statCard: {
    background: 'white',
    padding: '20px',
    borderRadius: '12px',
    textAlign: 'center',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
    border: '1px solid rgba(94,82,64,0.12)'
  },
  statIcon: {
    fontSize: '32px',
    marginBottom: '8px'
  },
  statValue: {
    fontSize: '28px',
    fontWeight: '600',
    color: '#134252',
    marginBottom: '4px'
  },
  statLabel: {
    fontSize: '14px',
    color: '#626C71'
  },
  section: {
    background: 'white',
    borderRadius: '12px',
    padding: '24px',
    marginBottom: '24px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
    border: '1px solid rgba(94,82,64,0.12)'
  },
  sectionTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#134252',
    marginBottom: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px'
  },
  formGroup: {
    marginBottom: '20px'
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: '500',
    color: '#134252',
    marginBottom: '8px'
  },
  input: {
    width: '100%',
    padding: '12px',
    border: '1px solid rgba(94,82,64,0.2)',
    borderRadius: '8px',
    fontSize: '15px',
    fontFamily: 'inherit'
  },
  textarea: {
    width: '100%',
    padding: '12px',
    border: '1px solid rgba(94,82,64,0.2)',
    borderRadius: '8px',
    fontSize: '15px',
    fontFamily: 'inherit',
    resize: 'vertical'
  },
  displayValue: {
    padding: '12px',
    background: 'rgba(33, 128, 141, 0.05)',
    borderRadius: '8px',
    fontSize: '15px',
    color: '#134252'
  },
  dietaryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
    gap: '12px'
  },
  dietaryCard: {
    padding: '16px',
    border: '2px solid rgba(94,82,64,0.2)',
    borderRadius: '8px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
    transition: 'all 0.2s',
    position: 'relative'
  },
  dietaryCardActive: {
    borderColor: '#21808D',
    background: 'rgba(33, 128, 141, 0.05)'
  },
  checkbox: {
    position: 'absolute',
    top: '8px',
    right: '8px'
  },
  dietaryIcon: {
    fontSize: '32px'
  },
  dietaryLabel: {
    fontSize: '14px',
    fontWeight: '500',
    color: '#134252'
  },
  settingsGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  settingItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px',
    background: 'rgba(33, 128, 141, 0.03)',
    borderRadius: '8px',
    border: '1px solid rgba(33, 128, 141, 0.1)'
  },
  settingLabel: {
    fontSize: '16px',
    fontWeight: '500',
    color: '#134252',
    marginBottom: '4px'
  },
  settingDescription: {
    fontSize: '13px',
    color: '#626C71'
  },
  toggleSwitch: {
    position: 'relative',
    display: 'inline-block',
    width: '50px',
    height: '26px'
  },
  toggleSlider: {
    position: 'absolute',
    cursor: 'pointer',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: '#ccc',
    transition: '0.4s',
    borderRadius: '34px'
  },
  actionsSection: {
    display: 'flex',
    justifyContent: 'center',
    marginTop: '32px'
  },
  logoutBtn: {
    padding: '12px 32px',
    background: '#C0152F',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '500',
    cursor: 'pointer'
  }
};

export default Profile;
