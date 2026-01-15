import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { useNavigate } from 'react-router-dom';
import './UserProfileForm.css';

const UserProfileForm = () => {
  const { register } = useUser();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    name: '',
    gender: '',
    birthDate: '',
    phone: '',
    email: '',
    address: '',
    occupation: '',
    hobbies: []
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitStatus, setSubmitStatus] = useState(null); // null, 'success', 'error'
  const [submitMessage, setSubmitMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const occupations = [
    'Software Engineer',
    'Student',
    'Teacher',
    'Designer',
    'Product Manager',
    'Other'
  ];

  const hobbyOptions = [
    'Reading',
    'Gaming',
    'Sports',
    'Travel',
    'Music',
    'Coding',
    'Art'
  ];

  // Real-time Validation Logic
  const validateField = (name, value) => {
    let error = '';
    
    switch (name) {
      case 'username':
        if (!value.trim()) error = '用户名不能为空';
        else if (value.length < 3) error = '用户名至少需要3个字符';
        break;

      case 'password':
        if (!value) error = '密码不能为空';
        else if (value.length < 6) error = '密码至少需要6个字符';
        break;

      case 'name':
        if (!value.trim()) error = '姓名不能为空';
        else if (value.length > 50) error = '姓名不能超过50个字符';
        break;
      
      case 'gender':
        if (!value) error = '请选择性别';
        break;

      case 'birthDate':
        if (!value) error = '请选择出生日期';
        break;

      case 'phone':
        if (!value) error = '手机号码不能为空';
        else if (!/^1[3-9]\d{9}$/.test(value)) error = '请输入有效的11位手机号码';
        break;

      case 'email':
        if (!value) error = '电子邮箱不能为空';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = '请输入有效的电子邮箱格式';
        break;

      case 'address':
        if (!value.trim()) error = '联系地址不能为空';
        break;

      case 'occupation':
        if (!value) error = '请选择职业';
        break;

      case 'hobbies':
        if (!value || value.length === 0) error = '请至少选择一项兴趣爱好';
        break;

      default:
        break;
    }
    return error;
  };

  // Handle Input Change
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    let newValue = value;

    if (type === 'checkbox') {
      const currentHobbies = [...formData.hobbies];
      if (checked) {
        currentHobbies.push(value);
      } else {
        const index = currentHobbies.indexOf(value);
        if (index > -1) currentHobbies.splice(index, 1);
      }
      newValue = currentHobbies;
    }

    setFormData(prev => ({ ...prev, [name]: newValue }));
    
    // Validate on change if already touched
    if (touched[name]) {
      setErrors(prev => ({ ...prev, [name]: validateField(name, newValue) }));
    }
  };

  // Handle Blur
  const handleBlur = (e) => {
    const { name, value } = e.target;
    // For checkboxes, name is same, handle specially? No, 'hobbies' works.
    setTouched(prev => ({ ...prev, [name]: true }));
    setErrors(prev => ({ ...prev, [name]: validateField(name, name === 'hobbies' ? formData.hobbies : value) }));
  };

  // Check form validity
  const isFormValid = () => {
    const newErrors = {};
    let isValid = true;
    
    Object.keys(formData).forEach(key => {
      const error = validateField(key, formData[key]);
      if (error) {
        newErrors[key] = error;
        isValid = false;
      }
    });

    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate all fields
    const newErrors = {};
    let isValid = true;
    Object.keys(formData).forEach(key => {
      const error = validateField(key, formData[key]);
      if (error) {
        newErrors[key] = error;
        isValid = false;
      }
    });
    setErrors(newErrors);
    setTouched(Object.keys(formData).reduce((acc, key) => ({ ...acc, [key]: true }), {}));

    if (!isValid) return;

    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      const result = await register(formData);

      if (result.success) {
        setSubmitStatus('success');
        setSubmitMessage(`注册成功！正在跳转...`);
        setTimeout(() => navigate('/'), 2000);
        
        setFormData({
            username: '',
            password: '',
            name: '',
            gender: '',
            birthDate: '',
            phone: '',
            email: '',
            address: '',
            occupation: '',
            hobbies: []
        });
        setTouched({});
      } else {
        setSubmitStatus('error');
        setSubmitMessage(result.error || '注册失败，请稍后重试');
      }
    } catch (err) {
      console.error('Submission error:', err);
      setSubmitStatus('error');
      setSubmitMessage('网络错误，无法连接到服务器');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="registration-container">
      <h2 className="registration-title">新用户注册</h2>
      
      {submitStatus && (
        <div className={`feedback-message ${submitStatus}`} style={{ position: 'relative', paddingRight: '30px' }}>
          {submitMessage}
          <span 
            onClick={() => setSubmitStatus(null)}
            style={{
              position: 'absolute',
              right: '10px',
              top: '50%',
              transform: 'translateY(-50%)',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
          >
            ✕
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        {/* Section 1: Basic Info */}
        <div className="form-section">
          <div className="section-title">
            <span>👤</span> 基本信息
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">用户名 <span className="required-mark">*</span></label>
              <input 
                type="text" 
                name="username" 
                className={`form-input ${errors.username ? 'error' : ''}`}
                value={formData.username}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="设置用户名"
              />
              {errors.username && <div className="error-message">⚠ {errors.username}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">密码 <span className="required-mark">*</span></label>
              <input 
                type="password" 
                name="password" 
                className={`form-input ${errors.password ? 'error' : ''}`}
                value={formData.password}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="设置登录密码"
              />
              {errors.password && <div className="error-message">⚠ {errors.password}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">姓名 <span className="required-mark">*</span></label>
              <input 
                type="text" 
                name="name" 
                className={`form-input ${errors.name ? 'error' : ''}`}
                value={formData.name}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="请输入您的姓名"
                maxLength={50}
              />
              {errors.name && <div className="error-message">⚠ {errors.name}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">性别 <span className="required-mark">*</span></label>
              <div className="radio-group">
                <label className="radio-label">
                  <input 
                    type="radio" 
                    name="gender" 
                    value="Male" 
                    checked={formData.gender === 'Male'}
                    onChange={handleChange}
                  /> 男
                </label>
                <label className="radio-label">
                  <input 
                    type="radio" 
                    name="gender" 
                    value="Female" 
                    checked={formData.gender === 'Female'}
                    onChange={handleChange}
                  /> 女
                </label>
                <label className="radio-label">
                  <input 
                    type="radio" 
                    name="gender" 
                    value="Other" 
                    checked={formData.gender === 'Other'}
                    onChange={handleChange}
                  /> 其他
                </label>
              </div>
              {errors.gender && touched.gender && <div className="error-message">⚠ {errors.gender}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">出生日期 <span className="required-mark">*</span></label>
              <input 
                type="date" 
                name="birthDate" 
                className={`form-input ${errors.birthDate ? 'error' : ''}`}
                value={formData.birthDate}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {errors.birthDate && <div className="error-message">⚠ {errors.birthDate}</div>}
            </div>
          </div>
        </div>

        {/* Section 2: Contact Info */}
        <div className="form-section">
          <div className="section-title">
            <span>📞</span> 联系方式
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">手机号码 <span className="required-mark">*</span></label>
              <input 
                type="tel" 
                name="phone" 
                className={`form-input ${errors.phone ? 'error' : ''}`}
                value={formData.phone}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="11位手机号码"
              />
              {errors.phone && <div className="error-message">⚠ {errors.phone}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">电子邮箱 <span className="required-mark">*</span></label>
              <input 
                type="email" 
                name="email" 
                className={`form-input ${errors.email ? 'error' : ''}`}
                value={formData.email}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="example@email.com"
              />
              {errors.email && <div className="error-message">⚠ {errors.email}</div>}
            </div>

            <div className="form-group full-width">
              <label className="form-label">联系地址 <span className="required-mark">*</span></label>
              <textarea 
                name="address" 
                className={`form-textarea ${errors.address ? 'error' : ''}`}
                value={formData.address}
                onChange={handleChange}
                onBlur={handleBlur}
                rows={3}
                placeholder="请输入详细地址"
              />
              {errors.address && <div className="error-message">⚠ {errors.address}</div>}
            </div>
          </div>
        </div>

        {/* Section 3: Other Info */}
        <div className="form-section">
          <div className="section-title">
            <span>🎨</span> 其他信息
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">职业 <span className="required-mark">*</span></label>
              <select 
                name="occupation" 
                className={`form-select ${errors.occupation ? 'error' : ''}`}
                value={formData.occupation}
                onChange={handleChange}
                onBlur={handleBlur}
              >
                <option value="">请选择职业</option>
                {occupations.map(occ => (
                  <option key={occ} value={occ}>{occ}</option>
                ))}
              </select>
              {errors.occupation && <div className="error-message">⚠ {errors.occupation}</div>}
            </div>

            <div className="form-group full-width">
              <label className="form-label">兴趣爱好 <span className="required-mark">*</span></label>
              <div className="checkbox-group">
                {hobbyOptions.map(hobby => (
                  <label key={hobby} className="checkbox-label">
                    <input 
                      type="checkbox" 
                      name="hobbies" 
                      value={hobby}
                      checked={formData.hobbies.includes(hobby)}
                      onChange={handleChange}
                      onBlur={() => handleBlur({target: {name: 'hobbies'}})}
                    /> {hobby}
                  </label>
                ))}
              </div>
              {errors.hobbies && touched.hobbies && <div className="error-message">⚠ {errors.hobbies}</div>}
            </div>
          </div>
        </div>

        <button 
          type="submit" 
          className="submit-btn" 
          disabled={isSubmitting || Object.keys(errors).length > 0 && Object.keys(touched).length > 0 && !isFormValid()}
        >
          {isSubmitting ? '提交中...' : '提交注册'}
        </button>
      </form>
    </div>
  );
};

export default UserProfileForm;
