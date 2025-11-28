import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import { Home, FileText, MessageSquare, Settings, LogOut, Upload, Users, Building, Droplet, Baby, Cross, Heart } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Label } from './ui/label';
import { Input } from './ui/input';

const API_URL = process.env.REACT_APP_BACKEND_URL;

function Sidebar({ user, onLogout, token, activeTab, setActiveTab, stats }) {
  const [profilePicture, setProfilePicture] = useState(user.profile_picture || null);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5242880) {
        toast.error('फाइल साइज 5MB पेक्षा कमी असावी');
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('profile_picture', selectedFile);

    try {
      const response = await axios.post(
        `${API_URL}/api/auth/profile-picture`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      setProfilePicture(response.data.profile_picture);
      toast.success('प्रोफाइल फोटो अपडेट झाला!');
      setSelectedFile(null);
      setPreviewUrl(null);
    } catch (error) {
      toast.error('अपलोड करताना त्रुटी');
    } finally {
      setUploading(false);
    }
  };

  const navItems = user.role === 'admin' ? [
    { id: 'overview', label: 'विहंगावलोकन', icon: Home },
    { id: 'users', label: 'वापरकर्ते', icon: Users },
    { id: 'properties', label: 'मालमत्ता', icon: Building },
    { id: 'birth', label: 'जन्म नोंदणी', icon: Baby },
    { id: 'death', label: 'मृत्यू नोंदणी', icon: Cross },
    { id: 'marriage', label: 'विवाह नोंदणी', icon: Heart },
    { id: 'certificates', label: 'प्रमाणपत्रे', icon: FileText },
    { id: 'grievances', label: 'तक्रारी', icon: MessageSquare }
  ] : [
    { id: 'taxes', label: 'कर भुगतान', icon: Home },
    { id: 'certificates', label: 'प्रमाणपत्रे', icon: FileText },
    { id: 'grievances', label: 'तक्रारी', icon: MessageSquare },
    { id: 'requests', label: 'विनंत्या', icon: Settings },
    { id: 'profile', label: 'माझी प्रोफाईल', icon: Users }
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2 className="sidebar-title">ग्रामपंचायत तळंदगे</h2>
      </div>

      <div className="sidebar-profile">
        <Dialog>
          <DialogTrigger asChild>
            <div className="profile-avatar-wrapper">
              <Avatar className="profile-avatar">
                <AvatarImage src={profilePicture ? `${API_URL}${profilePicture}` : previewUrl} />
                <AvatarFallback className="avatar-fallback">
                  {getInitials(user.full_name || user.fullName)}
                </AvatarFallback>
              </Avatar>
              <div className="avatar-upload-icon">
                <Upload size={16} />
              </div>
            </div>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>प्रोफाइल फोटो अपडेट करा</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="flex justify-center">
                <Avatar className="w-32 h-32">
                  <AvatarImage src={previewUrl || (profilePicture ? `${API_URL}${profilePicture}` : null)} />
                  <AvatarFallback className="text-4xl">
                    {getInitials(user.full_name || user.fullName)}
                  </AvatarFallback>
                </Avatar>
              </div>
              <div>
                <Label htmlFor="profile-pic">फोटो निवडा</Label>
                <Input
                  id="profile-pic"
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                />
              </div>
              {selectedFile && (
                <Button
                  onClick={handleUpload}
                  disabled={uploading}
                  className="w-full"
                >
                  {uploading ? 'अपलोड होत आहे...' : 'अपलोड करा'}
                </Button>
              )}
            </div>
          </DialogContent>
        </Dialog>

        <div className="profile-info">
          <h3 className="profile-name">{user.full_name || user.fullName}</h3>
          <Badge variant={user.role === 'admin' ? 'default' : 'secondary'} className="profile-badge">
            {user.role === 'admin' ? 'प्रशासक' : 'वापरकर्ता'}
          </Badge>
        </div>
      </div>

      {stats && (
        <div className="sidebar-stats">
          <Card className="stats-card">
            <div className="stat-item">
              <Building className="stat-icon" />
              <div>
                <p className="stat-label">मालमत्ता</p>
                <p className="stat-value">{stats.properties_count || stats.total_properties || 0}</p>
              </div>
            </div>
            <div className="stat-item">
              <Droplet className="stat-icon" />
              <div>
                <p className="stat-label">पाणी जोडणी</p>
                <p className="stat-value">{stats.water_connections_count || 0}</p>
              </div>
            </div>
            <div className="stat-item">
              <FileText className="stat-icon" />
              <div>
                <p className="stat-label">प्रमाणपत्रे</p>
                <p className="stat-value">{stats.certificates_count || stats.pending_certificates || 0}</p>
              </div>
            </div>
            {user.role === 'user' && (
              <div className="stat-item">
                <MessageSquare className="stat-icon" />
                <div>
                  <p className="stat-label">तक्रारी</p>
                  <p className="stat-value">{stats.grievances_count || 0}</p>
                </div>
              </div>
            )}
          </Card>
        </div>
      )}

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              data-testid={`sidebar-${item.id}`}
            >
              <Icon className="nav-icon" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <Button
          onClick={onLogout}
          variant="ghost"
          className="logout-button"
          data-testid="sidebar-logout-button"
        >
          <LogOut className="nav-icon" />
          <span>लॉगआउट</span>
        </Button>
      </div>
    </div>
  );
}

export default Sidebar;
