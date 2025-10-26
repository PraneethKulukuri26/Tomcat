import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const LandingPage = () => {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const [stats, setStats] = useState({
    foodShared: 0,
    carbonSaved: 0,
    activeUsers: 0,
    mealsDistributed: 0
  });

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    
    // Animate stats on mount
    animateStats();
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const animateStats = () => {
    const targets = {
      foodShared: 8932,
      carbonSaved: 4466,
      activeUsers: 2547,
      mealsDistributed: 12450
    };

    Object.keys(targets).forEach(key => {
      let current = 0;
      const increment = targets[key] / 60;
      const timer = setInterval(() => {
        current += increment;
        if (current >= targets[key]) {
          current = targets[key];
          clearInterval(timer);
        }
        setStats(prev => ({ ...prev, [key]: Math.floor(current) }));
      }, 30);
    });
  };

  const handleGetStarted = () => {
    const token = localStorage.getItem('token');
    if (token) {
      navigate('/dashboard');
    } else {
      navigate('/register');
    }
  };

  const handleWatchDemo = () => {
    setShowVideo(true);
  };

  const features = [
    {
      icon: '🔍',
      title: 'Find Food Near You',
      description: 'Browse available food items in your neighborhood with real-time updates',
      action: () => navigate('/browse')
    },
    {
      icon: '📤',
      title: 'Share Surplus Food',
      description: 'List your extra food and help reduce waste while helping others',
      action: () => navigate('/share-food')
    },
    {
      icon: '👥',
      title: 'Join Community',
      description: 'Connect with like-minded people committed to reducing food waste',
      action: () => navigate('/community')
    },
    {
      icon: '📊',
      title: 'Track Your Impact',
      description: 'Monitor your contribution to sustainability with detailed analytics',
      action: () => navigate('/impact')
    }
  ];

  const howItWorks = [
    {
      step: '1',
      title: 'Sign Up Free',
      description: 'Create your account in under 60 seconds',
      icon: '✍️'
    },
    {
      step: '2',
      title: 'List or Search',
      description: 'Share surplus food or find items near you',
      icon: '🔍'
    },
    {
      step: '3',
      title: 'Connect & Collect',
      description: 'Coordinate pickup with community members',
      icon: '🤝'
    },
    {
      step: '4',
      title: 'Make Impact',
      description: 'Track carbon savings and community contribution',
      icon: '🌱'
    }
  ];

  const testimonials = [
    {
      name: 'Priya Sharma',
      role: 'Donor',
      avatar: 'P',
      text: 'FoodShare helped me reduce waste and connect with my community. I\'ve shared over 50 meals in 3 months!',
      rating: 5
    },
    {
      name: 'Ramesh Kumar',
      role: 'Receiver',
      avatar: 'R',
      text: 'This platform is a blessing. Fresh, quality food available right in my neighborhood. Highly recommend!',
      rating: 5
    },
    {
      name: 'Sarah Martinez',
      role: 'Active Member',
      avatar: 'S',
      text: 'Love the impact tracking feature. Knowing I\'ve saved 25kg of CO₂ motivates me to share more!',
      rating: 5
    }
  ];

  return (
    <div style={styles.container}>
      {/* Header/Navigation */}
      <nav style={{
        ...styles.navbar,
        ...(isScrolled ? styles.navbarScrolled : {})
      }}>
        <div style={styles.navContent}>
          <div style={styles.logo} onClick={() => navigate('/')}>
            <span style={styles.logoIcon}>❤️</span>
            <span style={styles.logoText}>FoodShare</span>
          </div>
          <div style={styles.navLinks}>
            <a href="#how-it-works" style={styles.navLink}>How It Works</a>
            <a href="#features" style={styles.navLink}>Features</a>
            <a href="#impact" style={styles.navLink}>Impact</a>
            <a href="#testimonials" style={styles.navLink}>Reviews</a>
          </div>
          <button style={styles.getStartedBtn} onClick={handleGetStarted}>
            Get Started
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section style={styles.hero}>
        <div style={styles.heroContent}>
          <div style={styles.heroLeft}>
            <div style={styles.badge}>
              🌱 Reducing Community Waste by 50%
            </div>
            <h1 style={styles.heroTitle}>
              Zero Food Waste.<br />
              Maximum Community Share.
            </h1>
            <p style={styles.heroSubtitle}>
              Our AI-powered platform seamlessly connects surplus food directly to those who need it, making sustainable sharing simple and impactful.
            </p>
            <div style={styles.heroActions}>
              <button style={styles.primaryBtn} onClick={handleGetStarted}>
                ➤ Start Sharing Now
              </button>
              <button style={styles.secondaryBtn} onClick={handleWatchDemo}>
                ▶️ Watch a Quick Demo
              </button>
            </div>
            <div style={styles.heroStats}>
              <div style={styles.heroStat}>
                <div style={styles.heroStatValue}>10k+</div>
                <div style={styles.heroStatLabel}>Active Users</div>
              </div>
              <div style={styles.heroStat}>
                <div style={styles.heroStatValue}>50k+</div>
                <div style={styles.heroStatLabel}>Meals Shared</div>
              </div>
              <div style={styles.heroStat}>
                <div style={styles.heroStatValue}>25 tons</div>
                <div style={styles.heroStatLabel}>CO₂ Saved</div>
              </div>
            </div>
          </div>
          <div style={styles.heroRight}>
            <div style={styles.heroImage}>
              <div style={styles.heroIllustration}>
                🥗🍎🥖<br/>
                📦❤️🌍<br/>
                👥🤝🌱
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Stats Section */}
      <section style={styles.statsSection}>
        <div style={styles.statsContainer}>
          <div style={styles.statCard}>
            <div style={styles.statIcon}>🍽️</div>
            <div style={styles.statValue}>{stats.foodShared.toLocaleString()}</div>
            <div style={styles.statLabel}>Food Items Shared</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statIcon}>🌱</div>
            <div style={styles.statValue}>{stats.carbonSaved.toLocaleString()}kg</div>
            <div style={styles.statLabel}>CO₂ Emissions Saved</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statIcon}>👥</div>
            <div style={styles.statValue}>{stats.activeUsers.toLocaleString()}</div>
            <div style={styles.statLabel}>Active Community Members</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statIcon}>❤️</div>
            <div style={styles.statValue}>{stats.mealsDistributed.toLocaleString()}</div>
            <div style={styles.statLabel}>Meals Distributed</div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>How FoodShare Works</h2>
          <p style={styles.sectionSubtitle}>
            Get started in 4 simple steps and make an impact today
          </p>
        </div>
        <div style={styles.stepsContainer}>
          {howItWorks.map((step, index) => (
            <div key={index} style={styles.stepCard}>
              <div style={styles.stepNumber}>{step.step}</div>
              <div style={styles.stepIcon}>{step.icon}</div>
              <h3 style={styles.stepTitle}>{step.title}</h3>
              <p style={styles.stepDescription}>{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section id="features" style={styles.featuresSection}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Powerful Features</h2>
          <p style={styles.sectionSubtitle}>
            Everything you need to make food sharing effortless
          </p>
        </div>
        <div style={styles.featuresGrid}>
          {features.map((feature, index) => (
            <div 
              key={index} 
              style={styles.featureCard}
              onClick={feature.action}
            >
              <div style={styles.featureIcon}>{feature.icon}</div>
              <h3 style={styles.featureTitle}>{feature.title}</h3>
              <p style={styles.featureDescription}>{feature.description}</p>
              <button style={styles.featureBtn}>
                Explore →
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Impact Section */}
      <section id="impact" style={styles.impactSection}>
        <div style={styles.impactContent}>
          <div style={styles.impactLeft}>
            <h2 style={styles.impactTitle}>Your Impact Matters</h2>
            <p style={styles.impactText}>
              Every food item shared creates a ripple effect of positive change. Track your environmental impact, community contribution, and sustainability achievements in real-time.
            </p>
            <div style={styles.impactMetrics}>
              <div style={styles.impactMetric}>
                <div style={styles.impactMetricIcon}>🚗</div>
                <div>
                  <div style={styles.impactMetricValue}>122km</div>
                  <div style={styles.impactMetricLabel}>Car driving avoided per ton</div>
                </div>
              </div>
              <div style={styles.impactMetric}>
                <div style={styles.impactMetricIcon}>🌳</div>
                <div>
                  <div style={styles.impactMetricValue}>50+</div>
                  <div style={styles.impactMetricLabel}>Trees equivalent impact</div>
                </div>
              </div>
            </div>
            <button 
              style={styles.primaryBtn} 
              onClick={() => navigate('/impact')}
            >
              View My Impact
            </button>
          </div>
          <div style={styles.impactRight}>
            <div style={styles.impactVisual}>
              <div style={styles.impactCircle}>
                <span style={{fontSize: '64px'}}>🌍</span>
                <div style={styles.impactLabel}>Making a Difference</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" style={styles.testimonialsSection}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>What Our Community Says</h2>
          <p style={styles.sectionSubtitle}>
            Join thousands of satisfied users making a difference
          </p>
        </div>
        <div style={styles.testimonialsGrid}>
          {testimonials.map((testimonial, index) => (
            <div key={index} style={styles.testimonialCard}>
              <div style={styles.testimonialHeader}>
                <div style={styles.testimonialAvatar}>{testimonial.avatar}</div>
                <div>
                  <div style={styles.testimonialName}>{testimonial.name}</div>
                  <div style={styles.testimonialRole}>{testimonial.role}</div>
                </div>
              </div>
              <div style={styles.testimonialRating}>
                {'⭐'.repeat(testimonial.rating)}
              </div>
              <p style={styles.testimonialText}>{testimonial.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section style={styles.ctaSection}>
        <div style={styles.ctaContent}>
          <h2 style={styles.ctaTitle}>Ready to Make a Difference?</h2>
          <p style={styles.ctaText}>
            Join our growing community of food sharers and help create a sustainable future, one meal at a time.
          </p>
          <div style={styles.ctaButtons}>
            <button style={styles.ctaPrimaryBtn} onClick={handleGetStarted}>
              🚀 Get Started Free
            </button>
            <button style={styles.ctaSecondaryBtn} onClick={() => navigate('/browse')}>
              🔍 Browse Food Items
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={styles.footer}>
        <div style={styles.footerContent}>
          <div style={styles.footerSection}>
            <div style={styles.footerLogo}>
              <span style={styles.logoIcon}>❤️</span>
              <span style={styles.logoText}>FoodShare</span>
            </div>
            <p style={styles.footerText}>
              Making food sharing simple, sustainable, and impactful for communities worldwide.
            </p>
          </div>
          <div style={styles.footerSection}>
            <h4 style={styles.footerTitle}>Quick Links</h4>
            <a href="#how-it-works" style={styles.footerLink}>How It Works</a>
            <a href="#features" style={styles.footerLink}>Features</a>
            <a href="#impact" style={styles.footerLink}>Impact</a>
            <span style={styles.footerLink} onClick={() => navigate('/browse')}>Find Food</span>
          </div>
          <div style={styles.footerSection}>
            <h4 style={styles.footerTitle}>Community</h4>
            <span style={styles.footerLink} onClick={() => navigate('/community')}>Community Feed</span>
            <span style={styles.footerLink} onClick={() => navigate('/impact')}>Impact Dashboard</span>
            <span style={styles.footerLink} onClick={() => navigate('/profile')}>My Profile</span>
          </div>
          <div style={styles.footerSection}>
            <h4 style={styles.footerTitle}>Connect</h4>
            <a href="mailto:support@foodshare.com" style={styles.footerLink}>Support</a>
            <a href="#" style={styles.footerLink}>Privacy Policy</a>
            <a href="#" style={styles.footerLink}>Terms of Service</a>
          </div>
        </div>
        <div style={styles.footerBottom}>
          <p>© 2025 FoodShare. All rights reserved. Made with ❤️ for a sustainable future.</p>
        </div>
      </footer>

      {/* Video Modal */}
      {showVideo && (
        <div style={styles.modalOverlay} onClick={() => setShowVideo(false)}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <button style={styles.modalClose} onClick={() => setShowVideo(false)}>
              ✕
            </button>
            <h3 style={styles.modalTitle}>🎥 FoodShare Demo Video</h3>
            <div style={styles.videoContainer}>
              <div style={styles.videoPlaceholder}>
                <div style={{fontSize: '64px', marginBottom: '16px'}}>▶️</div>
                <p>Demo video coming soon!</p>
                <p style={{fontSize: '14px', color: '#626C71', marginTop: '8px'}}>
                  In the meantime, feel free to explore the platform
                </p>
                <button 
                  style={{...styles.primaryBtn, marginTop: '20px'}}
                  onClick={() => {
                    setShowVideo(false);
                    handleGetStarted();
                  }}
                >
                  Explore Platform →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    minHeight: '100vh',
    background: '#FCFCF9'
  },
  navbar: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    background: 'rgba(252, 252, 249, 0.95)',
    backdropFilter: 'blur(10px)',
    borderBottom: '1px solid rgba(94,82,64,0.1)',
    padding: '16px 24px',
    zIndex: 1000,
    transition: 'all 0.3s'
  },
  navbarScrolled: {
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
  },
  navContent: {
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
    fontSize: '20px',
    fontWeight: '600'
  },
  logoIcon: {
    fontSize: '24px'
  },
  logoText: {
    color: '#134252'
  },
  navLinks: {
    display: 'flex',
    gap: '32px',
    alignItems: 'center'
  },
  navLink: {
    color: '#626C71',
    textDecoration: 'none',
    fontSize: '15px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'color 0.2s'
  },
  getStartedBtn: {
    padding: '10px 24px',
    background: '#21808D',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background 0.2s'
  },
  hero: {
    paddingTop: '120px',
    paddingBottom: '80px',
    background: 'linear-gradient(135deg, rgba(76, 175, 80, 0.05), rgba(33, 128, 141, 0.05))'
  },
  heroContent: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 24px',
    display: 'flex',
    alignItems: 'center',
    gap: '60px'
  },
  heroLeft: {
    flex: 1
  },
  badge: {
    display: 'inline-block',
    padding: '8px 16px',
    background: 'rgba(76, 175, 80, 0.1)',
    border: '1px solid rgba(76, 175, 80, 0.3)',
    borderRadius: '20px',
    fontSize: '14px',
    fontWeight: '500',
    color: '#4CAF50',
    marginBottom: '24px'
  },
  heroTitle: {
    fontSize: '56px',
    fontWeight: '700',
    color: '#134252',
    lineHeight: '1.2',
    marginBottom: '24px',
    letterSpacing: '-0.02em'
  },
  heroSubtitle: {
    fontSize: '20px',
    color: '#626C71',
    lineHeight: '1.6',
    marginBottom: '32px',
    maxWidth: '600px'
  },
  heroActions: {
    display: 'flex',
    gap: '16px',
    marginBottom: '48px'
  },
  primaryBtn: {
    padding: '14px 32px',
    background: '#21808D',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'transform 0.2s'
  },
  secondaryBtn: {
    padding: '14px 32px',
    background: 'transparent',
    color: '#21808D',
    border: '2px solid #21808D',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background 0.2s'
  },
  heroStats: {
    display: 'flex',
    gap: '40px'
  },
  heroStat: {
    textAlign: 'center'
  },
  heroStatValue: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#134252',
    marginBottom: '4px'
  },
  heroStatLabel: {
    fontSize: '14px',
    color: '#626C71'
  },
  heroRight: {
    flex: 1
  },
  heroImage: {
    background: 'linear-gradient(135deg, #4CAF50, #21808D)',
    borderRadius: '20px',
    padding: '60px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 20px 40px rgba(33, 128, 141, 0.2)'
  },
  heroIllustration: {
    fontSize: '64px',
    textAlign: 'center',
    lineHeight: '1.4'
  },
  statsSection: {
    padding: '60px 24px',
    background: 'white'
  },
  statsContainer: {
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '24px'
  },
  statCard: {
    textAlign: 'center',
    padding: '32px',
    background: '#FCFCF9',
    borderRadius: '12px',
    border: '1px solid rgba(94,82,64,0.12)'
  },
  statIcon: {
    fontSize: '48px',
    marginBottom: '16px'
  },
  statValue: {
    fontSize: '36px',
    fontWeight: '700',
    color: '#134252',
    marginBottom: '8px'
  },
  statLabel: {
    fontSize: '15px',
    color: '#626C71'
  },
  section: {
    padding: '80px 24px',
    background: '#FCFCF9'
  },
  sectionHeader: {
    textAlign: 'center',
    marginBottom: '60px'
  },
  sectionTitle: {
    fontSize: '42px',
    fontWeight: '700',
    color: '#134252',
    marginBottom: '16px'
  },
  sectionSubtitle: {
    fontSize: '18px',
    color: '#626C71',
    maxWidth: '600px',
    margin: '0 auto'
  },
  stepsContainer: {
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '32px'
  },
  stepCard: {
    position: 'relative',
    padding: '32px',
    background: 'white',
    borderRadius: '12px',
    border: '2px solid rgba(33, 128, 141, 0.2)',
    textAlign: 'center'
  },
  stepNumber: {
    position: 'absolute',
    top: '-20px',
    left: '50%',
    transform: 'translateX(-50%)',
    width: '40px',
    height: '40px',
    background: '#21808D',
    color: 'white',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '20px',
    fontWeight: '700'
  },
  stepIcon: {
    fontSize: '48px',
    marginBottom: '16px'
  },
  stepTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#134252',
    marginBottom: '12px'
  },
  stepDescription: {
    fontSize: '15px',
    color: '#626C71',
    lineHeight: '1.6'
  },
  featuresSection: {
    padding: '80px 24px',
    background: 'white'
  },
  featuresGrid: {
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '32px'
  },
  featureCard: {
    padding: '32px',
    background: '#FCFCF9',
    borderRadius: '16px',
    border: '1px solid rgba(94,82,64,0.12)',
    cursor: 'pointer',
    transition: 'transform 0.2s, box-shadow 0.2s'
  },
  featureIcon: {
    fontSize: '48px',
    marginBottom: '20px'
  },
  featureTitle: {
    fontSize: '22px',
    fontWeight: '600',
    color: '#134252',
    marginBottom: '12px'
  },
  featureDescription: {
    fontSize: '15px',
    color: '#626C71',
    lineHeight: '1.6',
    marginBottom: '20px'
  },
  featureBtn: {
    padding: '10px 20px',
    background: '#21808D',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer'
  },
  impactSection: {
    padding: '80px 24px',
    background: 'linear-gradient(135deg, rgba(76, 175, 80, 0.05), rgba(33, 128, 141, 0.05))'
  },
  impactContent: {
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'flex',
    alignItems: 'center',
    gap: '60px'
  },
  impactLeft: {
    flex: 1
  },
  impactTitle: {
    fontSize: '42px',
    fontWeight: '700',
    color: '#134252',
    marginBottom: '24px'
  },
  impactText: {
    fontSize: '18px',
    color: '#626C71',
    lineHeight: '1.8',
    marginBottom: '32px'
  },
  impactMetrics: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    marginBottom: '32px'
  },
  impactMetric: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '20px',
    background: 'white',
    borderRadius: '12px'
  },
  impactMetricIcon: {
    fontSize: '36px'
  },
  impactMetricValue: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#134252'
  },
  impactMetricLabel: {
    fontSize: '14px',
    color: '#626C71'
  },
  impactRight: {
    flex: 1
  },
  impactVisual: {
    display: 'flex',
    justifyContent: 'center'
  },
  impactCircle: {
    width: '300px',
    height: '300px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #4CAF50, #21808D)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    boxShadow: '0 20px 40px rgba(33, 128, 141, 0.3)'
  },
  impactLabel: {
    marginTop: '16px',
    fontSize: '18px',
    fontWeight: '600'
  },
  testimonialsSection: {
    padding: '80px 24px',
    background: 'white'
  },
  testimonialsGrid: {
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '32px'
  },
  testimonialCard: {
    padding: '32px',
    background: '#FCFCF9',
    borderRadius: '12px',
    border: '1px solid rgba(94,82,64,0.12)'
  },
  testimonialHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    marginBottom: '16px'
  },
  testimonialAvatar: {
    width: '50px',
    height: '50px',
    borderRadius: '50%',
    background: '#21808D',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '20px',
    fontWeight: '700'
  },
  testimonialName: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#134252'
  },
  testimonialRole: {
    fontSize: '14px',
    color: '#626C71'
  },
  testimonialRating: {
    fontSize: '20px',
    marginBottom: '16px'
  },
  testimonialText: {
    fontSize: '15px',
    color: '#626C71',
    lineHeight: '1.7',
    fontStyle: 'italic'
  },
  ctaSection: {
    padding: '80px 24px',
    background: 'linear-gradient(135deg, #4CAF50, #21808D)',
    color: 'white',
    textAlign: 'center'
  },
  ctaContent: {
    maxWidth: '800px',
    margin: '0 auto'
  },
  ctaTitle: {
    fontSize: '48px',
    fontWeight: '700',
    marginBottom: '20px'
  },
  ctaText: {
    fontSize: '20px',
    opacity: 0.95,
    marginBottom: '40px',
    lineHeight: '1.7'
  },
  ctaButtons: {
    display: 'flex',
    gap: '16px',
    justifyContent: 'center',
    flexWrap: 'wrap'
  },
  ctaPrimaryBtn: {
    padding: '16px 40px',
    background: 'white',
    color: '#21808D',
    border: 'none',
    borderRadius: '8px',
    fontSize: '18px',
    fontWeight: '700',
    cursor: 'pointer'
  },
  ctaSecondaryBtn: {
    padding: '16px 40px',
    background: 'transparent',
    color: 'white',
    border: '2px solid white',
    borderRadius: '8px',
    fontSize: '18px',
    fontWeight: '700',
    cursor: 'pointer'
  },
  footer: {
    background: '#134252',
    color: 'white',
    padding: '60px 24px 20px'
  },
  footerContent: {
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '40px',
    marginBottom: '40px'
  },
  footerSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  footerLogo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '20px',
    fontWeight: '600',
    marginBottom: '12px'
  },
  footerText: {
    fontSize: '14px',
    opacity: 0.8,
    lineHeight: '1.6'
  },
  footerTitle: {
    fontSize: '16px',
    fontWeight: '600',
    marginBottom: '8px'
  },
  footerLink: {
    fontSize: '14px',
    opacity: 0.8,
    textDecoration: 'none',
    color: 'white',
    cursor: 'pointer',
    transition: 'opacity 0.2s'
  },
  footerBottom: {
    textAlign: 'center',
    paddingTop: '20px',
    borderTop: '1px solid rgba(255,255,255,0.1)',
    opacity: 0.7,
    fontSize: '14px'
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0,0,0,0.7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2000
  },
  modalContent: {
    background: 'white',
    borderRadius: '16px',
    padding: '32px',
    maxWidth: '800px',
    width: '90%',
    position: 'relative'
  },
  modalClose: {
    position: 'absolute',
    top: '16px',
    right: '16px',
    background: 'transparent',
    border: 'none',
    fontSize: '24px',
    cursor: 'pointer',
    color: '#626C71'
  },
  modalTitle: {
    fontSize: '24px',
    fontWeight: '600',
    color: '#134252',
    marginBottom: '24px'
  },
  videoContainer: {
    width: '100%',
    aspectRatio: '16/9',
    background: '#f5f5f5',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  videoPlaceholder: {
    textAlign: 'center',
    color: '#626C71'
  }
};

export default LandingPage;
