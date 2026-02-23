import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';


export default function LoginForm() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('');
   
    const [passwordError, setPasswordError] = useState('');

    const { login } = useContext(AuthContext);
    const navigate = useNavigate();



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
        if (name === 'email') {
            setEmail(value);
        } else if (name === 'password') {
            setPassword(value);
            validatePassword(value);
        } else if (name === 'role') setRole(value);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validPassword = validatePassword(password);
        if (!validPassword) return;
        try {
            const result = await login(email, password, role);
            if (result?.status === 'success') {
                const userRole = result.data?.role;
                if (userRole === 'OWNER') navigate('/owner/dashboard');
                else if (userRole === 'ASSIGNEE') navigate('/assignee/dashboard');
            } else {
                alert(result?.message || 'Login failed');
            }
        } catch (err) {
            alert(err?.response?.data?.message || 'Login failed');
        }
    };

    return (
        <div>
            <div style={{ minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
                <div className="row justify-content-center w-100">
                    <div className="col-12 col-sm-8 col-md-6 col-lg-4 d-flex justify-content-center">
                        <div className="card" style={{ border: '1px solid var(--border)', borderRadius: 8, width: '100%', maxWidth: 420 }}>
                            <div className="card-body" style={{ padding: '40px 30px' }}>
                                <h3 className="text-center mb-4">Sign In</h3>
                                <form onSubmit={handleSubmit}>
                                    <div className="mb-3">
                                        <label className="form-label">Email</label>
                                        <input
                                            type="email"
                                            className="form-control"
                                            name="email"
                                            value={email}
                                            onChange={handleChange}
                                            required
                                            style={{ padding: '10px', fontSize: 14 }}
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label">Password</label>
                                        <input
                                            type="password"
                                            className="form-control"
                                            name="password"
                                            value={password}
                                            onChange={handleChange}
                                            required
                                            style={{ padding: '10px', fontSize: 14 }}
                                        />
                                        {passwordError && <div className="text-danger mt-1" style={{ fontSize: 13 }}>{passwordError}</div>}
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label">I am a</label>
                                        <select
                                            className="form-select"
                                            name="role"
                                            value={role}
                                            onChange={handleChange}
                                            required
                                            style={{ padding: '10px', fontSize: 14 }}
                                        >
                                            <option value="">Choose...</option>
                                            <option value="OWNER">OWNER</option>
                                            <option value="ASSIGNEE">ASSIGNEE</option>
                                        </select>
                                    </div>

                                    <button
                                        type="submit"
                                        className="btn w-100"
                                        style={{ backgroundColor: 'var(--accent)', color: '#051018', padding: '12px', fontSize: 14 }}
                                    >
                                        Sign In
                                    </button>
                                </form>

                                <div className="text-center mt-3">
                                    <small>
                                        New to Issue Tracker?{' '}
                                        <Link to="/signup" style={{ color: 'var(--link)' }}>
                                            Create your account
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
