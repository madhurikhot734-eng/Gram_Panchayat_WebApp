import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';

const API_URL = process.env.REACT_APP_BACKEND_URL;

function Login({ onLogin }) {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formBody = new URLSearchParams();
      formBody.append('username', formData.username);
      formBody.append('password', formData.password);

      const response = await axios.post(
        `${API_URL}/api/auth/login`,
        formBody,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        }
      );

      toast.success('लॉगिन यशस्वी!');
      onLogin(response.data.access_token, response.data.user);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'लॉगिन अयशस्वी');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-wrapper">
        <div className="auth-header">
          <h1 className="gram-title">ग्रामपंचायत तळंदगे</h1>
          <p className="gram-subtitle">नागरिक सेवा पोर्टल</p>
        </div>

        <Card className="auth-card">
          <CardHeader>
            <CardTitle>लॉगिन</CardTitle>
            <CardDescription>आपल्या खात्यात प्रवेश करा</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <Label htmlFor="email">ईमेल</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  required
                  data-testid="login-email-input"
                />
              </div>

              <div className="form-group">
                <Label htmlFor="password">पासवर्ड</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                  data-testid="login-password-input"
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={loading}
                data-testid="login-submit-button"
              >
                {loading ? 'लॉगिन होत आहे...' : 'लॉगिन'}
              </Button>

              <p className="auth-link">
                खाते नाही? <Link to="/register">नोंदणी करा</Link>
              </p>
            </form>
          </CardContent>
        </Card>

        <div className="auth-info">
          <p className="demo-creds">डेमो खाते:</p>
          <p className="demo-creds-detail">Admin: admin@grampanchayat.com / admin123</p>
        </div>
      </div>
    </div>
  );
}

export default Login;
