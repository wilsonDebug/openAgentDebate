import React from 'react';
import UserProfileForm from '../components/UserProfileForm';
import { Link } from 'react-router-dom';

const RegisterPage = () => {
  return (
    <div style={{ minHeight: '100vh', background: '#f5f7fa', padding: '20px' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto 20px', padding: '10px' }}>
        <Link to="/" style={{ color: '#4CAF50', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '5px' }}>
          ← 返回首页
        </Link>
      </div>
      <UserProfileForm />
    </div>
  );
};

export default RegisterPage;
