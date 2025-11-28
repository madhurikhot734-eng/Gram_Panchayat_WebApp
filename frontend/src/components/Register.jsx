import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';

const API_URL = process.env.REACT_APP_BACKEND_URL;

function Register({ onRegister }) {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    phone: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/api/auth/register`, formData);
      toast.success('नोंदणी यशस्वी!');
      onRegister(response.data.access_token, response.data.user);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'नोंदणी अयशस्वी');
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
            <CardTitle>नोंदणी करा</CardTitle>
            <CardDescription>नवीन खाते तयार करा</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <Label htmlFor="full_name">पूर्ण नाव</Label>
                <Input
                  id="full_name"
                  type="text"
                  placeholder="आपले पूर्ण नाव"
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  required
                  data-testid="register-name-input"
                />
              </div>

              <div className="form-group">
                <Label htmlFor="email">ईमेल</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  data-testid="register-email-input"
                />
              </div>

              <div className="form-group">
                <Label htmlFor="phone">फोन नंबर</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="9999999999"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                  data-testid="register-phone-input"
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
                  data-testid="register-password-input"
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={loading}
                data-testid="register-submit-button"
              >
                {loading ? 'नोंदणी होत आहे...' : 'नोंदणी करा'}
              </Button>

              <p className="auth-link">
                आधीच खाते आहे? <Link to="/login">लॉगिन करा</Link>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default Register;
