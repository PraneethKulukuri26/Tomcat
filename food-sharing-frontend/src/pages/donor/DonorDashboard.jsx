import React, { useState } from 'react';
import {
  Row,
  Col,
  Card,
  Button,
  List,
  Tag,
  Typography,
  Space,
  Avatar,
} from 'antd';
import {
  PlusOutlined,
  RestOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { colors } from '../../theme/colors';

const { Text, Title } = Typography;
import { useNavigate } from 'react-router-dom';

const DonorDashboard = () => {
  const navigate = useNavigate();
  
  const [stats] = useState({
    totalDonations: 24,
    activeListing: 3,
    completedDonations: 21,
    peopleHelped: 45,
  });

  const [myListings] = useState([
    {
      id: 1,
      title: 'Fresh Vegetable Tree',
      status: 'active',
      quantity: '3kg',
      interestedUsers: 5,
      createdAt: '2 hours ago',
    },
    {
      id: 2,
      title: 'Homemade Pasta',
      status: 'claimed',
      quantity: '4 servings',
      claimedBy: 'Rahul',
      createdAt: '1 day ago',
    },
    {
      id: 3,
      title: 'Fresh Bread Loaves',
      status: 'completed',
      quantity: '6 loaves',
      completedAt: '3 days ago',
    },
  ]);

  const StatsCard = ({ title, value, icon, color }) => (
    <div style={{ 
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-start',
      gap: '4px'
    }}>
      <Text type="secondary">{title}</Text>
      <Space align="center">
        <Text style={{ 
          fontSize: '28px', 
          fontWeight: 600,
          color: color || colors.textPrimary 
        }}>
          {value}
        </Text>
        <Avatar 
          icon={icon} 
          style={{ 
            backgroundColor: `${color}20`,
            color: color
          }} 
        />
      </Space>
    </div>
  );

  const StatusTag = ({ status }) => {
    const config = {
      active: { 
        color: colors.primary,
        bg: '#4CAF5015',
        text: 'Active',
        icon: <ClockCircleOutlined />
      },
      claimed: { 
        color: colors.warning,
        bg: '#FF980015',
        text: 'Claimed',
        icon: <RestOutlined />
      },
      completed: { 
        color: colors.textSecondary,
        bg: '#75757515',
        text: 'Completed',
        icon: <CheckCircleOutlined />
      }
    }[status];

    return (
      <Tag
        icon={config.icon}
        style={{
          color: config.color,
          backgroundColor: config.bg,
          border: 'none',
          borderRadius: '16px',
          padding: '2px 12px',
        }}
      >
        {config.text}
      </Tag>
    );
  };

  return (
    <div style={{ 
      padding: '24px 32px',
      maxWidth: '1200px',
      margin: '0 auto',
      boxSizing: 'border-box',
      width: '100%'
    }}>
      <Row justify="space-between" align="middle" style={{ marginBottom: 32 }}>
        <Col>
          <Space direction="vertical" size={4}>
            <Space align="center">
              <Title level={3} style={{ margin: 0 }}>Donor Dashboard</Title>
            </Space>
            <Text type="secondary">Manage your food donations</Text>
          </Space>
        </Col>
        <Col>
          <Button
            type="primary"
            size="large"
            icon={<PlusOutlined />}
            onClick={() => navigate('/create-listing')}
            style={{ 
              background: colors.primary,
              borderRadius: '8px',
              height: '40px',
              boxShadow: 'none'
            }}
          >
            Share Food
          </Button>
        </Col>
      </Row>

      {/* Stats */}
      <Row gutter={[32, 32]} style={{ marginBottom: 32 }}>
        <Col xs={24} sm={12} md={6}>
          <StatsCard
            title="Total Donations"
            value={stats.totalDonations}
            icon={<RestOutlined />}
            color={colors.primary}
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatsCard
            title="Active Listings"
            value={stats.activeListing}
            icon={<ClockCircleOutlined />}
            color={colors.primary}
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatsCard
            title="Completed"
            value={stats.completedDonations}
            icon={<CheckCircleOutlined />}
            color={colors.secondary}
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatsCard
            title="People Helped"
            value={stats.peopleHelped}
            icon={<UserOutlined />}
            color={colors.warning}
          />
        </Col>
      </Row>

      {/* My Listings */}
      <div style={{ marginBottom: 16 }}>
        <Title level={5} style={{ margin: 0 }}>My Food Listings</Title>
      </div>
      <List
        dataSource={myListings}
        renderItem={listing => (
          <Card
            key={listing.id}
            style={{ 
              marginBottom: 16,
              borderRadius: '8px',
              boxShadow: '0 1px 2px rgba(0,0,0,0.06)'
            }}
            bodyStyle={{ padding: '16px' }}
          >
            <Row align="middle" justify="space-between">
              <Col flex="auto">
                <Space size={16} align="start">
                  <Avatar
                    icon={<RestOutlined />}
                    style={{
                      backgroundColor: `${colors.primary}15`,
                      color: colors.primary
                    }}
                  />
                  <Space direction="vertical" size={4}>
                    <Space size={8}>
                      <Text strong>{listing.title}</Text>
                      <StatusTag status={listing.status} />
                    </Space>
                    <Text type="secondary">Quantity: {listing.quantity}</Text>
                    {listing.status === 'active' && (
                      <Text style={{ color: colors.primary }}>
                        {listing.interestedUsers} people interested
                      </Text>
                    )}
                    {listing.status === 'claimed' && (
                      <Text style={{ color: colors.warning }}>
                        Claimed by {listing.claimedBy}
                      </Text>
                    )}
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                      {listing.createdAt || listing.completedAt}
                    </Text>
                  </Space>
                </Space>
              </Col>
              <Col>
                <Button
                  type="default"
                  style={{
                    borderRadius: '6px',
                    border: `1px solid ${colors.divider}`
                  }}
                >
                  View Details
                </Button>
              </Col>
            </Row>
          </Card>
        )}
      />
    </div>
  );
};

export default DonorDashboard;
