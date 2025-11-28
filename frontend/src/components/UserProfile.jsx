import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';

const API_URL = process.env.REACT_APP_BACKEND_URL;

function UserProfile({ user, token, onProfileUpdate }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: user.full_name || '',
    phone: user.phone || '',
    aadhaarNumber: user.aadhaar_number || '',
    dateOfBirth: user.date_of_birth || '',
    gender: user.gender || '',
    fatherName: user.father_name || '',
    motherName: user.mother_name || '',
    spouseName: user.spouse_name || '',
    houseNumber: user.house_number || '',
    streetLane: user.street_lane || '',
    village: user.village || 'तळंदगे',
    taluka: user.taluka || 'हातकणंगले',
    district: user.district || 'कोल्हापूर',
    state: user.state || 'महाराष्ट्र',
    pinCode: user.pin_code || '',
    permanentAddress: user.permanent_address || ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.put(
        `${API_URL}/api/auth/profile`,
        formData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      toast.success('प्रोफाईल यशस्वीरित्या अपडेट केली!');
      if (onProfileUpdate) {
        onProfileUpdate(response.data.user);
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'प्रोफाईल अपडेट करताना त्रुटी');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-container">
      <Card>
        <CardHeader>
          <CardTitle>माझी प्रोफाईल</CardTitle>
          <CardDescription>
            प्रमाणपत्र निर्मितीसाठी आवश्यक सर्व माहिती भरा
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="profile-form">
            {/* Basic Information */}
            <div className="form-section">
              <h3 className="form-section-title">मूलभूत माहिती</h3>
              
              <div className="form-grid">
                <div className="form-group">
                  <Label htmlFor="fullName">पूर्ण नाव *</Label>
                  <Input
                    id="fullName"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <Label htmlFor="phone">मोबाईल नंबर *</Label>
                  <Input
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <Label htmlFor="aadhaarNumber">आधार क्रमांक</Label>
                  <Input
                    id="aadhaarNumber"
                    name="aadhaarNumber"
                    value={formData.aadhaarNumber}
                    onChange={handleChange}
                    maxLength="12"
                    placeholder="XXXX-XXXX-XXXX"
                  />
                </div>

                <div className="form-group">
                  <Label htmlFor="dateOfBirth">जन्मतारीख</Label>
                  <Input
                    id="dateOfBirth"
                    name="dateOfBirth"
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <Label htmlFor="gender">लिंग</Label>
                  <Select 
                    value={formData.gender} 
                    onValueChange={(value) => handleSelectChange('gender', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="लिंग निवडा" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">पुरुष</SelectItem>
                      <SelectItem value="Female">स्त्री</SelectItem>
                      <SelectItem value="Other">इतर</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Family Information */}
            <div className="form-section">
              <h3 className="form-section-title">कौटुंबिक माहिती</h3>
              
              <div className="form-grid">
                <div className="form-group">
                  <Label htmlFor="fatherName">वडिलांचे नाव</Label>
                  <Input
                    id="fatherName"
                    name="fatherName"
                    value={formData.fatherName}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <Label htmlFor="motherName">आईचे नाव</Label>
                  <Input
                    id="motherName"
                    name="motherName"
                    value={formData.motherName}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <Label htmlFor="spouseName">पती/पत्नीचे नाव</Label>
                  <Input
                    id="spouseName"
                    name="spouseName"
                    value={formData.spouseName}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* Address Information */}
            <div className="form-section">
              <h3 className="form-section-title">पत्ता माहिती</h3>
              
              <div className="form-grid">
                <div className="form-group">
                  <Label htmlFor="houseNumber">घर क्रमांक</Label>
                  <Input
                    id="houseNumber"
                    name="houseNumber"
                    value={formData.houseNumber}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <Label htmlFor="streetLane">गल्ली/रस्ता</Label>
                  <Input
                    id="streetLane"
                    name="streetLane"
                    value={formData.streetLane}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <Label htmlFor="village">गाव *</Label>
                  <Input
                    id="village"
                    name="village"
                    value={formData.village}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <Label htmlFor="taluka">तालुका</Label>
                  <Input
                    id="taluka"
                    name="taluka"
                    value={formData.taluka}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <Label htmlFor="district">जिल्हा</Label>
                  <Input
                    id="district"
                    name="district"
                    value={formData.district}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <Label htmlFor="state">राज्य</Label>
                  <Input
                    id="state"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <Label htmlFor="pinCode">पिन कोड</Label>
                  <Input
                    id="pinCode"
                    name="pinCode"
                    value={formData.pinCode}
                    onChange={handleChange}
                    maxLength="6"
                  />
                </div>
              </div>

              <div className="form-group">
                <Label htmlFor="permanentAddress">कायमचा पत्ता (संपूर्ण)</Label>
                <Textarea
                  id="permanentAddress"
                  name="permanentAddress"
                  value={formData.permanentAddress}
                  onChange={handleChange}
                  rows={3}
                  placeholder="संपूर्ण पत्ता येथे लिहा..."
                />
              </div>
            </div>

            <div className="form-actions">
              <Button type="submit" disabled={loading}>
                {loading ? 'सेव्ह करत आहे...' : 'प्रोफाईल सेव्ह करा'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <style jsx>{`
        .profile-container {
          max-width: 1000px;
          margin: 0 auto;
          padding: 20px;
        }

        .profile-form {
          display: flex;
          flex-direction: column;
          gap: 30px;
        }

        .form-section {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .form-section-title {
          font-size: 18px;
          font-weight: 600;
          color: #333;
          margin-bottom: 8px;
          padding-bottom: 8px;
          border-bottom: 2px solid #ff8c00;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 16px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .form-actions {
          display: flex;
          justify-content: flex-end;
          padding-top: 20px;
          border-top: 1px solid #e0e0e0;
        }

        @media (max-width: 768px) {
          .form-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}

export default UserProfile;
