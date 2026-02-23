import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../../services/userService';


export default function SignUpForm() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ 
    name: '',
     email: '',
      password: '', 
      role: ''
   });
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const validateEmail = (value) => {
    if (!value.endsWith('@gmail.com')) {
      setEmailError('Email must be a @gmail.com address');
      return false;
    }
    setEmailError('');
    return true;
  };

  const validatePassword = (value) => {
    if (value.length < 6) {
      setPasswordError('Password should be six characters');
      return false;
    }
    setPasswordError('');
    return true;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === 'email') validateEmail(value);
    if (name === 'password') validatePassword(value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validEmail = validateEmail(formData.email);
    const validPassword = validatePassword(formData.password);
    if (!validEmail || !validPassword) return;
    try {
      const responseData = await registerUser(formData);
      console.log('User registered:', responseData);
      if (responseData?.userId) {
        setFormData({ name: '', email: '', password: '', role: '' });
        // Redirect to login page after successful registration
        setTimeout(() => {
          navigate('/login');
        }, 1000);
      }
    } catch (err) {
      console.error('Registration failed:', err);
      alert(err?.response?.data?.message || 'Registration failed. Please try again.');
    }
  };

  return (
    <div>
      <div style={{ minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <div className="row justify-content-center w-100">
          <div className="col-12 col-sm-8 col-md-6 col-lg-4 d-flex justify-content-center">
            <div className="card" style={{ border: '1px solid var(--border)', borderRadius: 8, width: '100%', maxWidth: 520 }}>
              <div className="card-body" style={{ padding: '30px 24px' }}>
                <h3 className="text-center mb-4">Create Account</h3>

                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label">Your name</label>
                    <input type="text" className="form-control" name="name" value={formData.name} onChange={handleChange} required placeholder="Enter your full name" style={{ padding: '10px' }} />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Email</label>
                    <input type="email" className="form-control" name="email" value={formData.email} onChange={handleChange} required placeholder="Enter your email" style={{ padding: '10px' }} />
                    {emailError && <div className="text-danger mt-1" style={{ fontSize: 13 }}>{emailError}</div>}
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Password</label>
                    <input type="password" className="form-control" name="password" value={formData.password} onChange={handleChange} required placeholder="Enter your password" style={{ padding: '10px' }} />
                    {passwordError && <div className="text-danger mt-1" style={{ fontSize: 13 }}>{passwordError}</div>}
                  </div>

                  <div className="mb-3">
                    <label className="form-label">I am a</label>
                    <select className="form-select" name="role" value={formData.role} onChange={handleChange} required style={{ padding: '10px' }}>
                      <option value="">Choose...</option>
                      <option value="ASSIGNEE">ASSIGNEE</option>
                      <option value="OWNER">OWNER</option>
                    </select>
                  </div>

                  <button type="submit" className="btn w-100" style={{ backgroundColor: 'var(--accent)', color: '#051018', padding: '12px', fontWeight: 700 }}>Sign Up</button>
                </form>

                <div className="text-center mt-3">
                  <small>
                    Already have an account?{' '}
                    <Link to="/login" style={{ color: 'var(--link)' }}>
                      Sign in
                    </Link>
                  </small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
                       

