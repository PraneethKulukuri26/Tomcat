import React, { useEffect, useState } from 'react';
import {
  Layout,
  Typography,
  Button,
  Row,
  Col,
  Card,
  Tag,
  Space,
  Menu,
  theme,
} from 'antd';
import {
  EnvironmentOutlined,
  TeamOutlined,
  RiseOutlined,
  RestOutlined,
  UploadOutlined,
  SearchOutlined,
  SmileOutlined,
  PlayCircleOutlined,
  ArrowRightOutlined,
  LeafOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Title, Paragraph, Text } = Typography;
const { Header, Content } = Layout;
const { useToken } = theme;

const LandingPage = () => {
  const navigate = useNavigate();
  const { token } = useToken();
  const [scrollY, setScrollY] = useState(0);
  
  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const features = [
    {
      icon: <EnvironmentOutlined />,
      title: 'Hyperlocal Matching',
      description: 'AI-powered location-based food discovery within minutes',
    },
    {
      icon: <LeafOutlined />,
      title: 'Zero Waste Mission',
      description: 'Join the movement to eliminate food waste globally',
    },
    {
      icon: <TeamOutlined />,
      title: 'Community Power',
      description: 'Connect with 10,000+ neighbors building sustainability',
    },
    {
      icon: <RiseOutlined />,
      title: 'Smart Predictions',
      description: 'Real-time freshness scoring and demand forecasting',
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      {/* Fixed Header */}
      <Header
        style={{
          position: 'fixed',
          zIndex: 1000,
          width: '100%',
          padding: '0 50px',
          background: scrollY > 50 ? 'rgba(255, 255, 255, 0.9)' : 'transparent',
          backdropFilter: scrollY > 50 ? 'blur(20px)' : 'none',
          transition: 'all 0.3s',
          borderBottom: scrollY > 50 ? '1px solid #f0f0f0' : 'none',
        }}
      >
        <Row justify="space-between" align="middle" style={{ height: '100%' }}>
          <Col>
            <Space align="center">
              <LeafOutlined style={{ fontSize: '24px', color: token.colorPrimary }} />
              <Title level={3} style={{ margin: 0, color: token.colorPrimary }}>
                FoodShare
              </Title>
            </Space>
          </Col>
          <Col>
            <Space size={24}>
              <Menu
                mode="horizontal"
                style={{ background: 'transparent', border: 'none' }}
                items={[
                  { key: 'how', label: 'How It Works' },
                  { key: 'impact', label: 'Impact' },
                  { key: 'about', label: 'About Us' },
                ]}
              />
              <Button type="primary" size="large" onClick={() => navigate('/register')}>
                Join Now
              </Button>
            </Space>
          </Col>
        </Row>
      </Header>

      {/* Hero + Sections */}
      <Content style={{ padding: '120px 50px 50px' }}>
        <Row justify="center" align="middle" gutter={[48, 48]} style={{ marginTop: 32 }}>
          <Col xs={24} md={12}>
            <div style={{ maxWidth: 600 }}>
              <Tag color="success" style={{ padding: '8px 16px', marginBottom: 24, fontSize: '14px' }}>
                🚀 Reducing Community Waste by 50%
              </Tag>

              <Title style={{ marginBottom: 24, fontSize: 48, lineHeight: 1.1 }}>
                Zero Food Waste.
                <br />
                Maximum Community Share.
              </Title>
              <Paragraph style={{ fontSize: 18, marginBottom: 32, color: token.colorTextSecondary }}>
                Our AI-powered platform seamlessly connects surplus food directly to those who need it,
                making sustainable sharing simple and impactful.
              </Paragraph>

              <Space size={16} style={{ marginBottom: 48 }}>
                <Button 
                  type="primary"
                  size="large"
                  icon={<PlayCircleOutlined />}
                  onClick={() => navigate('/register')}
                  style={{ height: 48, padding: '0 32px', fontSize: 16 }}
                >
                  Start Sharing Now
                </Button>
                <Button
                  size="large"
                  icon={<ArrowRightOutlined />}
                  onClick={() => navigate('/demo')}
                  style={{ height: 48, padding: '0 32px', fontSize: 16 }}
                >
                  Watch a Quick Demo
                </Button>
              </Space>
            </div>
          </Col>

          <Col xs={24} md={12}>
            <Card
              style={{
                background: token.colorBgContainer,
                borderRadius: 16,
                boxShadow: '0 20px 60px rgba(0,0,0,0.1)',
                overflow: 'hidden',
              }}
            >
              <div style={{ 
                background: token.colorPrimary,
                height: 400,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative'
              }}>
                <RestOutlined style={{ fontSize: 120, color: '#fff' }} />
              </div>
              <Card.Meta
                title={
                  <Text strong style={{ fontSize: 18 }}>
                    🌱 Join 10,000+ people reducing food waste
                  </Text>
                }
                style={{ padding: 24 }}
              />
            </Card>
          </Col>
        </Row>

        {/* Simplified rotating badge / animations (removed mixed MUI code) */}
        <Row justify="center" style={{ marginTop: 40 }}>
          <Col>
            <Card style={{ borderRadius: 12, padding: 24, textAlign: 'center' }}>
              <Title level={3} style={{ marginBottom: 8 }}>Enjoy</Title>
              <Paragraph style={{ marginBottom: 0 }}>the fastest way</Paragraph>
              <div style={{ height: 12 }} />
              <Text type="secondary">Rotating badge & animations removed for compatibility</Text>
            </Card>
          </Col>
        </Row>

        {/* Stats Section */}
        <Row gutter={[24, 24]} style={{ marginTop: 48 }}>
          {[
            { value: '10K+', label: 'Active Users' },
            { value: '50K+', label: 'Meals Shared' },
            { value: '2.5M kg', label: 'CO₂ Saved' },
            { value: '98%', label: 'Success Rate' },
          ].map((stat, index) => (
            <Col xs={12} md={6} key={index}>
              <Card style={{ textAlign: 'center' }}>
                <Title level={2} style={{ margin: 0 }}>{stat.value}</Title>
                <Paragraph style={{ margin: 0 }}>{stat.label}</Paragraph>
              </Card>
            </Col>
          ))}
        </Row>

        {/* Features Grid (converted to Ant Design Cards) */}
        <Row gutter={[24, 24]} style={{ marginTop: 48 }}>
          {features.map((feature, index) => (
            <Col xs={24} md={12} key={index}>
              <Card hoverable style={{ borderRadius: 12 }}>
                <Space align="start">
                  <div style={{ fontSize: 28, marginRight: 16 }}>{feature.icon}</div>
                  <div>
                    <Title level={4} style={{ margin: 0 }}>{feature.title}</Title>
                    <Paragraph style={{ margin: 0 }}>{feature.description}</Paragraph>
                  </div>
                </Space>
              </Card>
            </Col>
          ))}
        </Row>

        {/* CTA Section */}
        <Row justify="center" style={{ marginTop: 48 }}>
          <Col>
            <Card style={{ textAlign: 'center', borderRadius: 12, background: token.colorPrimary, color: '#fff' }}>
              <Title level={2} style={{ color: '#fff' }}>Ready to Make a Difference?</Title>
              <Paragraph style={{ color: 'rgba(255,255,255,0.9)' }}>Join thousands reducing food waste in their communities</Paragraph>
              <Button type="primary" size="large" onClick={() => navigate('/register')}>Get Started Now</Button>
            </Card>
          </Col>
        </Row>
      </Content>
    </Layout>
  );
};

export default LandingPage;
