import React, { useState, useEffect } from 'react';

const CreateListingPage = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    quantity: '',
    unit: 'servings',
    pickupLocation: '',
    availableFrom: '',
    availableUntil: '',
    dietaryTags: [],
    imagePreview: null,
    latitude: null,
    longitude: null
  });

  const [errors, setErrors] = useState({});
  const [showMap, setShowMap] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [nearbyUsers, setNearbyUsers] = useState([]);
  const [gettingLocation, setGettingLocation] = useState(false);

  // Mock nearby donors/receivers (In production, fetch from API)
  const mockNearbyUsers = [
    { id: 1, name: 'Ramesh K.', type: 'donor', lat: 12.9716, lng: 77.5946, distance: '0.8 km', items: 5 },
    { id: 2, name: 'Priya S.', type: 'receiver', lat: 12.9726, lng: 77.5956, distance: '1.2 km', requests: 3 },
    { id: 3, name: 'Sarah M.', type: 'donor', lat: 12.9706, lng: 77.5936, distance: '0.5 km', items: 8 },
    { id: 4, name: 'Anand P.', type: 'receiver', lat: 12.9736, lng: 77.5966, distance: '1.5 km', requests: 2 },
    { id: 5, name: 'Maria L.', type: 'donor', lat: 12.9696, lng: 77.5926, distance: '0.9 km', items: 3 }
  ];

  useEffect(() => {
    if (showMap) {
      setNearbyUsers(mockNearbyUsers);
    }
  }, [showMap]);

  const categories = [
    { value: 'cooked', label: '🍲 Cooked Meals', description: 'Ready-to-eat prepared food' },
    { value: 'fresh', label: '🥬 Fresh Produce', description: 'Vegetables, fruits, dairy' },
    { value: 'packaged', label: '📦 Packaged Food', description: 'Sealed, unopened items' },
    { value: 'baked', label: '🥖 Baked Goods', description: 'Bread, pastries, desserts' },
    { value: 'beverages', label: '🥤 Beverages', description: 'Drinks and liquids' }
  ];

  const dietaryOptions = [
    { id: 'vegetarian', label: 'Vegetarian', icon: '🥗' },
    { id: 'vegan', label: 'Vegan', icon: '🌱' },
    { id: 'gluten-free', label: 'Gluten-Free', icon: '🌾' },
    { id: 'dairy-free', label: 'Dairy-Free', icon: '🥛' },
    { id: 'nut-free', label: 'Nut-Free', icon: '🥜' },
    { id: 'spicy', label: 'Spicy', icon: '🌶️' },
    { id: 'organic', label: 'Organic', icon: '🌿' },
    { id: 'halal', label: 'Halal', icon: '☪️' }
  ];

  const units = ['servings', 'kg', 'grams', 'items', 'liters'];

  const getCurrentLocation = () => {
    setGettingLocation(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation({ lat: latitude, lng: longitude });
          setFormData(prev => ({
            ...prev,
            latitude,
            longitude
          }));
          setGettingLocation(false);
          alert('✅ Location captured successfully!');
        },
        (error) => {
          console.error('Error getting location:', error);
          setGettingLocation(false);
          alert('Unable to get location. Please enter location manually or enable location services.');
        },
        {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 0
        }
      );
    } else {
      setGettingLocation(false);
      alert('Geolocation is not supported by your browser');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleDietaryToggle = (tagId) => {
    setFormData(prev => ({
      ...prev,
      dietaryTags: prev.dietaryTags.includes(tagId)
        ? prev.dietaryTags.filter(t => t !== tagId)
        : [...prev.dietaryTags, tagId]
    }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, imagePreview: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.category) newErrors.category = 'Category is required';
    if (!formData.quantity) newErrors.quantity = 'Quantity is required';
    if (!formData.pickupLocation.trim()) newErrors.pickupLocation = 'Pickup location is required';
    if (!formData.availableFrom) newErrors.availableFrom = 'Start time is required';
    if (!formData.availableUntil) newErrors.availableUntil = 'End time is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      alert(`✅ Food listing created successfully!\n\n${formData.title}\n\nLocation: ${formData.latitude ? `${formData.latitude.toFixed(4)}, ${formData.longitude.toFixed(4)}` : 'Not set'}\n\nYour food item is now available for the community. You'll be notified when someone requests it.`);
      setFormData({
        title: '',
        description: '',
        category: '',
        quantity: '',
        unit: 'servings',
        pickupLocation: '',
        availableFrom: '',
        availableUntil: '',
        dietaryTags: [],
        imagePreview: null,
        latitude: null,
        longitude: null
      });
      setUserLocation(null);
    }
  };

  const getCategoryIcon = (categoryValue) => {
    const category = categories.find(c => c.value === categoryValue);
    return category ? category.label.split(' ')[0] : '🍽️';
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>➕ Share Food</h1>
          <p style={styles.subtitle}>List your surplus food to help reduce waste</p>
        </div>
        <button 
          style={styles.mapToggleBtn}
          onClick={() => setShowMap(!showMap)}
        >
          {showMap ? '📝 Form View' : '🗺️ Map View'}
        </button>
      </div>

      {showMap ? (
        /* MAP VIEW */
        <div style={styles.mapContainer}>
          <div style={styles.mapSection}>
            <div style={styles.mapHeader}>
              <h2 style={styles.mapTitle}>🗺️ Active Donors & Receivers Near You</h2>
              <button style={styles.locateBtn} onClick={getCurrentLocation} disabled={gettingLocation}>
                {gettingLocation ? '⌛ Getting Location...' : '📍 Get My Location'}
              </button>
            </div>

            {/* Map Display */}
            <div style={styles.mapDisplay}>
              <div style={styles.mapPlaceholder}>
                <div style={styles.mapIcon}>🗺️</div>
                <p style={styles.mapText}>Interactive Map</p>
                {userLocation && (
                  <div style={styles.coordinates}>
                    Your Location: {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
                  </div>
                )}
                <p style={styles.mapHint}>
                  Click "Get My Location" to see donors and receivers near you
                </p>
              </div>
            </div>

            {/* Legend */}
            <div style={styles.legend}>
              <div style={styles.legendItem}>
                <span style={{...styles.legendDot, background: '#4CAF50'}}>📤</span>
                <span>Donors</span>
              </div>
              <div style={styles.legendItem}>
                <span style={{...styles.legendDot, background: '#21808D'}}>📥</span>
                <span>Receivers</span>
              </div>
              <div style={styles.legendItem}>
                <span style={{...styles.legendDot, background: '#FF9800'}}>📍</span>
                <span>You</span>
              </div>
            </div>
          </div>

          {/* Nearby Users List */}
          <div style={styles.nearbySection}>
            <h3 style={styles.nearbyTitle}>Nearby Users ({nearbyUsers.length})</h3>
            <div style={styles.nearbyList}>
              {nearbyUsers.map(user => (
                <div key={user.id} style={styles.nearbyCard}>
                  <div style={{
                    ...styles.nearbyAvatar,
                    background: user.type === 'donor' ? '#4CAF50' : '#21808D'
                  }}>
                    {user.type === 'donor' ? '📤' : '📥'}
                  </div>
                  <div style={styles.nearbyInfo}>
                    <div style={styles.nearbyName}>{user.name}</div>
                    <div style={styles.nearbyType}>
                      {user.type === 'donor' ? `${user.items} items shared` : `${user.requests} requests`}
                    </div>
                    <div style={styles.nearbyDistance}>📍 {user.distance}</div>
                  </div>
                  <button style={styles.viewProfileBtn}>View</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* FORM VIEW */
        <>
          <div style={styles.infoBanner}>
            <span style={{fontSize: '20px'}}>⚠️</span>
            <div>
              <strong>Food Safety Guidelines:</strong> Only share food that's safe for consumption. 
              Ensure proper storage and accurate expiry information.
            </div>
          </div>

          <form onSubmit={handleSubmit} style={styles.form}>
            {/* Image Upload */}
            <div style={styles.section}>
              <label style={styles.sectionTitle}>
                📤 Food Photo (Optional)
              </label>
              <div style={styles.imageUpload}>
                {formData.imagePreview ? (
                  <div style={styles.imagePreview}>
                    <img src={formData.imagePreview} alt="Preview" style={styles.previewImage} />
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, imagePreview: null }))}
                      style={styles.removeImageBtn}
                    >
                      ✕ Remove
                    </button>
                  </div>
                ) : (
                  <label style={styles.uploadPlaceholder}>
                    <span style={{fontSize: '32px'}}>📤</span>
                    <div style={styles.uploadText}>Click to upload or drag and drop</div>
                    <div style={styles.uploadHint}>PNG, JPG up to 10MB</div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      style={styles.fileInput}
                    />
                  </label>
                )}
              </div>
            </div>

            {/* Basic Information */}
            <div style={styles.section}>
              <label style={styles.sectionTitle}>Basic Information</label>
              
              <div style={styles.formGroup}>
                <label style={styles.label}>
                  Food Title <span style={styles.required}>*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="e.g., Fresh Biryani, Mixed Vegetables, Bread Loaves"
                  style={{
                    ...styles.input,
                    ...(errors.title ? styles.inputError : {})
                  }}
                />
                {errors.title && <div style={styles.errorText}>{errors.title}</div>}
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  Description <span style={styles.required}>*</span>
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe your food item: what it is, how it was prepared, ingredients, etc."
                  rows={4}
                  style={{
                    ...styles.textarea,
                    ...(errors.description ? styles.inputError : {})
                  }}
                />
                {errors.description && <div style={styles.errorText}>{errors.description}</div>}
              </div>
            </div>

            {/* Category Selection */}
            <div style={styles.section}>
              <label style={styles.sectionTitle}>
                🏷️ Category <span style={styles.required}>*</span>
              </label>
              <div style={styles.categoryGrid}>
                {categories.map(category => (
                  <label
                    key={category.value}
                    style={{
                      ...styles.categoryCard,
                      ...(formData.category === category.value ? styles.categoryCardActive : {})
                    }}
                  >
                    <input
                      type="radio"
                      name="category"
                      value={category.value}
                      checked={formData.category === category.value}
                      onChange={handleInputChange}
                      style={styles.radioInput}
                    />
                    <div style={styles.categoryLabel}>{category.label}</div>
                    <div style={styles.categoryDescription}>{category.description}</div>
                  </label>
                ))}
              </div>
              {errors.category && <div style={styles.errorText}>{errors.category}</div>}
            </div>

            {/* Quantity */}
            <div style={styles.section}>
              <label style={styles.sectionTitle}>
                📦 Quantity <span style={styles.required}>*</span>
              </label>
              <div style={styles.quantityRow}>
                <div style={styles.formGroup}>
                  <input
                    type="number"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleInputChange}
                    placeholder="e.g., 5"
                    min="0"
                    step="0.1"
                    style={{
                      ...styles.input,
                      ...(errors.quantity ? styles.inputError : {})
                    }}
                  />
                  {errors.quantity && <div style={styles.errorText}>{errors.quantity}</div>}
                </div>
                <select
                  name="unit"
                  value={formData.unit}
                  onChange={handleInputChange}
                  style={styles.select}
                >
                  {units.map(unit => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Dietary Information */}
            <div style={styles.section}>
              <label style={styles.sectionTitle}>Dietary Information</label>
              <div style={styles.dietaryGrid}>
                {dietaryOptions.map(option => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => handleDietaryToggle(option.id)}
                    style={{
                      ...styles.dietaryTag,
                      ...(formData.dietaryTags.includes(option.id) ? styles.dietaryTagActive : {})
                    }}
                  >
                    {option.icon} {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Pickup Details with Geo-location */}
            <div style={styles.section}>
              <label style={styles.sectionTitle}>
                📍 Pickup Details
              </label>
              
              <div style={styles.locationRow}>
                <div style={{ ...styles.formGroup, flex: 1 }}>
                  <label style={styles.label}>
                    Pickup Location <span style={styles.required}>*</span>
                  </label>
                  <input
                    type="text"
                    name="pickupLocation"
                    value={formData.pickupLocation}
                    onChange={handleInputChange}
                    placeholder="e.g., Gandhi Nagar, Near City Mall"
                    style={{
                      ...styles.input,
                      ...(errors.pickupLocation ? styles.inputError : {})
                    }}
                  />
                  {errors.pickupLocation && <div style={styles.errorText}>{errors.pickupLocation}</div>}
                </div>
                <button
                  type="button"
                  style={styles.getLocationBtn}
                  onClick={getCurrentLocation}
                  disabled={gettingLocation}
                >
                  {gettingLocation ? '⌛' : '📍'} {gettingLocation ? 'Getting...' : 'Auto-detect'}
                </button>
              </div>

              {formData.latitude && formData.longitude && (
                <div style={styles.locationInfo}>
                  ✅ Location captured: {formData.latitude.toFixed(4)}, {formData.longitude.toFixed(4)}
                </div>
              )}

              <div style={styles.timeRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>
                    Available From <span style={styles.required}>*</span>
                  </label>
                  <input
                    type="datetime-local"
                    name="availableFrom"
                    value={formData.availableFrom}
                    onChange={handleInputChange}
                    style={{
                      ...styles.input,
                      ...(errors.availableFrom ? styles.inputError : {})
                    }}
                  />
                  {errors.availableFrom && <div style={styles.errorText}>{errors.availableFrom}</div>}
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>
                    Available Until <span style={styles.required}>*</span>
                  </label>
                  <input
                    type="datetime-local"
                    name="availableUntil"
                    value={formData.availableUntil}
                    onChange={handleInputChange}
                    style={{
                      ...styles.input,
                      ...(errors.availableUntil ? styles.inputError : {})
                    }}
                  />
                  {errors.availableUntil && <div style={styles.errorText}>{errors.availableUntil}</div>}
                </div>
              </div>
            </div>

            {/* Preview */}
            {formData.title && (
              <div style={styles.section}>
                <label style={styles.sectionTitle}>Preview</label>
                <div style={styles.preview}>
                  <div style={styles.previewImageContainer}>
                    {formData.imagePreview ? (
                      <img src={formData.imagePreview} alt="Preview" style={styles.previewImg} />
                    ) : (
                      <div style={styles.previewPlaceholder}>
                        {getCategoryIcon(formData.category)}
                      </div>
                    )}
                  </div>
                  <div style={styles.previewContent}>
                    <h3 style={styles.previewTitle}>{formData.title || 'Food Title'}</h3>
                    <div style={styles.previewTags}>
                      {formData.dietaryTags.map(tag => {
                        const option = dietaryOptions.find(o => o.id === tag);
                        return (
                          <span key={tag} style={styles.previewTag}>
                            {option?.icon} {option?.label}
                          </span>
                        );
                      })}
                    </div>
                    <p style={styles.previewDescription}>
                      {formData.description || 'Description will appear here...'}
                    </p>
                    <div style={styles.previewDetails}>
                      {formData.quantity && (
                        <span>📦 {formData.quantity} {formData.unit}</span>
                      )}
                      {formData.pickupLocation && (
                        <span>📍 {formData.pickupLocation}</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Submit Actions */}
            <div style={styles.actions}>
              <button type="button" style={styles.cancelBtn}>
                Cancel
              </button>
              <button type="submit" style={styles.submitBtn}>
                🎉 Publish Listing
              </button>
            </div>
          </form>
        </>
      )}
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
    marginBottom: '24px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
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
  mapToggleBtn: {
    padding: '12px 24px',
    background: '#21808D',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background 0.2s'
  },
  mapContainer: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '24px'
  },
  mapSection: {
    background: 'white',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
    border: '1px solid rgba(94,82,64,0.12)'
  },
  mapHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px'
  },
  mapTitle: {
    fontSize: '22px',
    fontWeight: '600',
    color: '#134252',
    margin: 0
  },
  locateBtn: {
    padding: '10px 20px',
    background: '#4CAF50',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer'
  },
  mapDisplay: {
    width: '100%',
    height: '500px',
    background: '#f5f5f5',
    borderRadius: '12px',
    marginBottom: '20px',
    overflow: 'hidden',
    border: '2px solid rgba(94,82,64,0.1)'
  },
  mapPlaceholder: {
    width: '100%',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#626C71'
  },
  mapIcon: {
    fontSize: '64px',
    marginBottom: '16px'
  },
  mapText: {
    fontSize: '20px',
    fontWeight: '600',
    marginBottom: '8px'
  },
  coordinates: {
    fontSize: '14px',
    color: '#21808D',
    fontWeight: '500',
    marginTop: '12px'
  },
  mapHint: {
    fontSize: '14px',
    color: '#626C71',
    marginTop: '8px'
  },
  legend: {
    display: 'flex',
    gap: '24px',
    justifyContent: 'center'
  },
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px'
  },
  legendDot: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '16px'
  },
  nearbySection: {
    background: 'white',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
    border: '1px solid rgba(94,82,64,0.12)'
  },
  nearbyTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#134252',
    marginBottom: '20px'
  },
  nearbyList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  nearbyCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '16px',
    background: '#f9f9f9',
    borderRadius: '8px',
    border: '1px solid rgba(94,82,64,0.08)'
  },
  nearbyAvatar: {
    width: '48px',
    height: '48px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '24px',
    color: 'white',
    flexShrink: 0
  },
  nearbyInfo: {
    flex: 1
  },
  nearbyName: {
    fontSize: '15px',
    fontWeight: '600',
    color: '#134252',
    marginBottom: '2px'
  },
  nearbyType: {
    fontSize: '13px',
    color: '#626C71',
    marginBottom: '4px'
  },
  nearbyDistance: {
    fontSize: '12px',
    color: '#4CAF50',
    fontWeight: '500'
  },
  viewProfileBtn: {
    padding: '6px 16px',
    background: '#21808D',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '13px',
    fontWeight: '500',
    cursor: 'pointer'
  },
  infoBanner: {
    background: 'rgba(33, 128, 141, 0.1)',
    border: '1px solid rgba(33, 128, 141, 0.3)',
    borderRadius: '8px',
    padding: '12px 16px',
    marginBottom: '24px',
    display: 'flex',
    gap: '12px',
    alignItems: 'start',
    fontSize: '14px',
    color: '#134252'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '32px'
  },
  section: {
    background: 'white',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
    border: '1px solid rgba(94,82,64,0.12)'
  },
  sectionTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#134252',
    marginBottom: '16px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  formGroup: {
    marginBottom: '16px'
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: '500',
    color: '#134252',
    marginBottom: '8px'
  },
  required: {
    color: '#C0152F'
  },
  input: {
    width: '100%',
    padding: '12px',
    border: '1px solid rgba(94,82,64,0.2)',
    borderRadius: '8px',
    fontSize: '15px',
    fontFamily: 'inherit',
    transition: 'border-color 0.2s'
  },
  inputError: {
    borderColor: '#C0152F'
  },
  textarea: {
    width: '100%',
    padding: '12px',
    border: '1px solid rgba(94,82,64,0.2)',
    borderRadius: '8px',
    fontSize: '15px',
    fontFamily: 'inherit',
    resize: 'vertical',
    transition: 'border-color 0.2s'
  },
  select: {
    padding: '12px',
    border: '1px solid rgba(94,82,64,0.2)',
    borderRadius: '8px',
    fontSize: '15px',
    fontFamily: 'inherit',
    minWidth: '150px',
    cursor: 'pointer'
  },
  errorText: {
    color: '#C0152F',
    fontSize: '13px',
    marginTop: '6px'
  },
  imageUpload: {
    width: '100%'
  },
  uploadPlaceholder: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px',
    border: '2px dashed rgba(94,82,64,0.3)',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'border-color 0.2s',
    color: '#626C71'
  },
  uploadText: {
    marginTop: '12px',
    fontSize: '15px',
    fontWeight: '500'
  },
  uploadHint: {
    marginTop: '4px',
    fontSize: '13px'
  },
  fileInput: {
    display: 'none'
  },
  imagePreview: {
    position: 'relative',
    borderRadius: '8px',
    overflow: 'hidden'
  },
  previewImage: {
    width: '100%',
    maxHeight: '300px',
    objectFit: 'cover'
  },
  removeImageBtn: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    padding: '8px 16px',
    background: 'rgba(0,0,0,0.7)',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '14px',
    cursor: 'pointer',
    fontFamily: 'inherit'
  },
  categoryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '12px'
  },
  categoryCard: {
    padding: '16px',
    border: '2px solid rgba(94,82,64,0.2)',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    background: 'white'
  },
  categoryCardActive: {
    borderColor: '#21808D',
    background: 'rgba(33, 128, 141, 0.05)'
  },
  radioInput: {
    display: 'none'
  },
  categoryLabel: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#134252',
    marginBottom: '4px'
  },
  categoryDescription: {
    fontSize: '13px',
    color: '#626C71'
  },
  quantityRow: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '12px'
  },
  dietaryGrid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px'
  },
  dietaryTag: {
    padding: '8px 16px',
    border: '1px solid rgba(94,82,64,0.2)',
    borderRadius: '20px',
    background: 'white',
    fontSize: '14px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    fontFamily: 'inherit'
  },
  dietaryTagActive: {
    background: '#21808D',
    color: 'white',
    borderColor: '#21808D'
  },
  locationRow: {
    display: 'flex',
    gap: '12px',
    alignItems: 'end',
    marginBottom: '16px'
  },
  getLocationBtn: {
    padding: '12px 20px',
    background: '#4CAF50',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    height: '48px'
  },
  locationInfo: {
    padding: '12px',
    background: 'rgba(76, 175, 80, 0.1)',
    borderRadius: '8px',
    fontSize: '14px',
    color: '#4CAF50',
    fontWeight: '500',
    marginBottom: '16px'
  },
  timeRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px'
  },
  preview: {
    display: 'flex',
    gap: '20px',
    padding: '16px',
    background: 'rgba(33, 128, 141, 0.03)',
    borderRadius: '8px',
    border: '1px solid rgba(33, 128, 141, 0.1)'
  },
  previewImageContainer: {
    flexShrink: 0
  },
  previewImg: {
    width: '150px',
    height: '150px',
    objectFit: 'cover',
    borderRadius: '8px'
  },
  previewPlaceholder: {
    width: '150px',
    height: '150px',
    background: 'linear-gradient(135deg, #4CAF50, #21808D)',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '48px'
  },
  previewContent: {
    flex: 1
  },
  previewTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#134252',
    marginBottom: '8px'
  },
  previewTags: {
    display: 'flex',
    gap: '8px',
    marginBottom: '12px',
    flexWrap: 'wrap'
  },
  previewTag: {
    padding: '4px 10px',
    background: 'rgba(33, 128, 141, 0.1)',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '500',
    color: '#21808D'
  },
  previewDescription: {
    fontSize: '14px',
    color: '#626C71',
    marginBottom: '12px',
    lineHeight: '1.6'
  },
  previewDetails: {
    display: 'flex',
    gap: '16px',
    fontSize: '13px',
    color: '#626C71'
  },
  actions: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'flex-end',
    paddingTop: '16px'
  },
  cancelBtn: {
    padding: '12px 32px',
    background: 'transparent',
    border: '1px solid rgba(94,82,64,0.2)',
    borderRadius: '8px',
    fontSize: '15px',
    fontWeight: '500',
    cursor: 'pointer',
    fontFamily: 'inherit'
  },
  submitBtn: {
    padding: '12px 32px',
    background: '#21808D',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '15px',
    fontWeight: '500',
    cursor: 'pointer',
    fontFamily: 'inherit'
  }
};

export default CreateListingPage;
