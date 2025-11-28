import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Input } from './ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import Sidebar from './Sidebar';

const API_URL = process.env.REACT_APP_BACKEND_URL;

function AdminDashboard({ user, onLogout, token }) {
  const [dashboard, setDashboard] = useState(null);
  const [certificates, setCertificates] = useState([]);
  const [grievances, setGrievances] = useState([]);
  const [waterRequests, setWaterRequests] = useState([]);
  const [houseRequests, setHouseRequests] = useState([]);
  const [properties, setProperties] = useState([]);
  const [users, setUsers] = useState([]);
  const [birthRegistrations, setBirthRegistrations] = useState([]);
  const [deathRegistrations, setDeathRegistrations] = useState([]);
  const [marriageRegistrations, setMarriageRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);

  const [grievanceUpdate, setGrievanceUpdate] = useState({
    status: '',
    admin_response: ''
  });

  const [houseNumberInput, setHouseNumberInput] = useState('');

  // User management state
  const [userForm, setUserForm] = useState({
    email: '',
    password: '',
    fullName: '',
    phone: '',
    role: 'user'
  });
  const [editingUser, setEditingUser] = useState(null);
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);

  useEffect(() => {
    fetchData();
    fetchStats();
  }, []);

  const fetchData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [dashRes, certsRes, grievRes, propsRes, usersRes, birthRes, deathRes, marriageRes] = await Promise.all([
        axios.get(`${API_URL}/api/admin/dashboard`, { headers }),
        axios.get(`${API_URL}/api/certificates`, { headers }),
        axios.get(`${API_URL}/api/grievances`, { headers }),
        axios.get(`${API_URL}/api/properties`, { headers }),
        axios.get(`${API_URL}/api/admin/users`, { headers }).catch(() => ({ data: [] })),
        axios.get(`${API_URL}/api/admin/birth-registrations`, { headers }).catch(() => ({ data: [] })),
        axios.get(`${API_URL}/api/admin/death-registrations`, { headers }).catch(() => ({ data: [] })),
        axios.get(`${API_URL}/api/admin/marriage-registrations`, { headers }).catch(() => ({ data: [] }))
      ]);

      setDashboard(dashRes.data);
      setCertificates(certsRes.data);
      setGrievances(grievRes.data);
      setProperties(propsRes.data);
      setUsers(usersRes.data);
      setBirthRegistrations(birthRes.data);
      setDeathRegistrations(deathRes.data);
      setMarriageRegistrations(marriageRes.data);
    } catch (error) {
      toast.error('डेटा लोड करताना त्रुटी');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const response = await axios.get(`${API_URL}/api/admin/dashboard`, { headers });
      setStats(response.data);
    } catch (error) {
      console.error('Stats fetch error:', error);
    }
  };

  const handleApproveCertificate = async (certId) => {
    try {
      await axios.post(
        `${API_URL}/api/certificates/approve/${certId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('प्रमाणपत्र मंजूर केले!');
      fetchData();
    } catch (error) {
      toast.error('मंजूरी देताना त्रुटी');
    }
  };

  const handleUpdateGrievance = async (grievanceId) => {
    try {
      await axios.put(
        `${API_URL}/api/grievances/${grievanceId}`,
        grievanceUpdate,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('तक्रार अद्यतनित केली!');
      fetchData();
      setGrievanceUpdate({ status: '', admin_response: '' });
    } catch (error) {
      toast.error('अद्यतनित करताना त्रुटी');
    }
  };

  const handleApproveWaterConnection = async (requestId) => {
    try {
      await axios.post(
        `${API_URL}/api/water-connections/approve/${requestId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('पाणी जोडणी मंजूर केली!');
      fetchData();
    } catch (error) {
      toast.error('मंजूरी देताना त्रुटी');
    }
  };

  const handleApproveHouseNumber = async (requestId) => {
    if (!houseNumberInput) {
      toast.error('कृपया घर क्रमांक प्रविष्ट करा');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('house_number', houseNumberInput);

      await axios.post(
        `${API_URL}/api/house-number-requests/approve/${requestId}`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('घर क्रमांक नियुक्त केला!');
      fetchData();
      setHouseNumberInput('');
    } catch (error) {
      toast.error('मंजूरी देताना त्रुटी');
    }
  };

  const handleImportProperties = async () => {
    try {
      await axios.post(
        `${API_URL}/api/admin/import-properties`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('मालमत्ता आयात झाल्या!');
      fetchData();
    } catch (error) {
      toast.error('आयात करताना त्रुटी');
    }
  };

  // User Management Handlers
  const handleAddUser = async () => {
    try {
      await axios.post(
        `${API_URL}/api/admin/users`,
        userForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('वापरकर्ता जोडला!');
      setIsUserDialogOpen(false);
      setUserForm({ email: '', password: '', fullName: '', phone: '', role: 'user' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.error || 'वापरकर्ता जोडताना त्रुटी');
    }
  };

  const handleEditUser = async () => {
    try {
      await axios.put(
        `${API_URL}/api/admin/users/${editingUser.id}`,
        userForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('वापरकर्ता अद्यतनित केला!');
      setIsUserDialogOpen(false);
      setEditingUser(null);
      setUserForm({ email: '', password: '', fullName: '', phone: '', role: 'user' });
      fetchData();
    } catch (error) {
      toast.error('अद्यतनित करताना त्रुटी');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('तुम्हाला खात्री आहे की तुम्ही हा वापरकर्ता हटवू इच्छिता?')) {
      return;
    }
    try {
      await axios.delete(
        `${API_URL}/api/admin/users/${userId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('वापरकर्ता हटवला!');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.error || 'हटवताना त्रुटी');
    }
  };

  const openEditUserDialog = (user) => {
    setEditingUser(user);
    setUserForm({
      email: user.email,
      fullName: user.fullName || user.full_name,
      phone: user.phone,
      role: user.role,
      password: '' // Don't populate password
    });
    setIsUserDialogOpen(true);
  };

  // Birth Registration Handlers
  const handleApproveRejectBirth = async (registrationId, status) => {
    try {
      await axios.put(
        `${API_URL}/api/admin/birth-registrations/${registrationId}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(`जन्म नोंदणी ${status === 'approved' ? 'मंजूर' : 'नाकारली'}!`);
      fetchData();
    } catch (error) {
      toast.error('अद्यतनित करताना त्रुटी');
    }
  };

  // Death Registration Handlers
  const handleApproveRejectDeath = async (registrationId, status) => {
    try {
      await axios.put(
        `${API_URL}/api/admin/death-registrations/${registrationId}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(`मृत्यू नोंदणी ${status === 'approved' ? 'मंजूर' : 'नाकारली'}!`);
      fetchData();
    } catch (error) {
      toast.error('अद्यतनित करताना त्रुटी');
    }
  };

  // Marriage Registration Handlers
  const handleApproveRejectMarriage = async (registrationId, status) => {
    try {
      await axios.put(
        `${API_URL}/api/admin/marriage-registrations/${registrationId}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(`विवाह नोंदणी ${status === 'approved' ? 'मंजूर' : 'नाकारली'}!`);
      fetchData();
    } catch (error) {
      toast.error('अद्यतनित करताना त्रुटी');
    }
  };

  if (loading) {
    return <div className="dashboard-loading">लोड होत आहे...</div>;
  }

  return (
    <div className="dashboard-with-sidebar admin-dashboard">
      <Sidebar 
        user={user} 
        onLogout={onLogout} 
        token={token} 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        stats={stats}
      />
      
      <main className="dashboard-content">
        <div className="dashboard-content-header">
          <h1 className="dashboard-content-title">प्रशासन पॅनेल</h1>
          <p className="dashboard-content-subtitle">ग्रामपंचायत तळंदगे</p>
        </div>

        <div className="dashboard-tabs-content">
          {activeTab === 'overview' && (
          <div className="tab-content">
            <div className="stats-grid">
              <Card data-testid="total-users-card">
                <CardHeader>
                  <CardTitle>एकूण वापरकर्ते</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="stat-number">{dashboard?.total_users || 0}</p>
                </CardContent>
              </Card>

              <Card data-testid="total-properties-card">
                <CardHeader>
                  <CardTitle>एकूण मालमत्ता</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="stat-number">{dashboard?.total_properties || 0}</p>
                </CardContent>
              </Card>

              <Card data-testid="pending-certificates-card">
                <CardHeader>
                  <CardTitle>प्रलंबित प्रमाणपत्रे</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="stat-number">{dashboard?.pending_certificates || 0}</p>
                </CardContent>
              </Card>

              <Card data-testid="pending-grievances-card">
                <CardHeader>
                  <CardTitle>प्रलंबित तक्रारी</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="stat-number">{dashboard?.pending_grievances || 0}</p>
                </CardContent>
              </Card>

              <Card data-testid="pending-water-requests-card">
                <CardHeader>
                  <CardTitle>पाणी जोडणी विनंत्या</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="stat-number">{dashboard?.pending_water_requests || 0}</p>
                </CardContent>
              </Card>

              <Card data-testid="pending-house-requests-card">
                <CardHeader>
                  <CardTitle>घर क्रमांक विनंत्या</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="stat-number">{dashboard?.pending_house_requests || 0}</p>
                </CardContent>
              </Card>
            </div>
          </div>
          )}

          {activeTab === 'certificates' && (
          <div className="tab-content">
            <div className="certificates-section">
              <h2 className="section-title">प्रमाणपत्र विनंत्या</h2>
              <div className="cards-grid">
                {certificates.length === 0 ? (
                  <p className="no-data">कोणतीही प्रमाणपत्र विनंती नाही</p>
                ) : (
                  certificates.map((cert) => (
                    <Card key={cert.id} data-testid={`certificate-card-${cert.id}`}>
                      <CardHeader>
                        <CardTitle>{cert.certificateType || cert.certificate_type}</CardTitle>
                        <CardDescription>{cert.applicantName || cert.applicant_name}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="property-details">
                          <p>विनंती ID: {cert.id.substring(0, 20)}...</p>
                          <Badge variant={cert.status === 'approved' ? 'success' : cert.status === 'rejected' ? 'destructive' : 'default'}>
                            {cert.status === 'approved' ? 'मंजूर' : cert.status === 'rejected' ? 'नाकारले' : 'प्रलंबित'}
                          </Badge>
                          {cert.status === 'pending' && (
                            <Button
                              onClick={() => handleApproveCertificate(cert.id)}
                              className="w-full mt-4"
                              data-testid={`approve-certificate-${cert.id}`}
                            >
                              मंजूर करा
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </div>
          )}

          {activeTab === 'grievances' && (
          <div className="tab-content">
            <div className="grievances-section">
              <h2 className="section-title">तक्रारी</h2>
              <div className="cards-grid">
                {grievances.length === 0 ? (
                  <p className="no-data">कोणतीही तक्रार नाही</p>
                ) : (
                  grievances.map((griev) => (
                    <Card key={griev.id} data-testid={`grievance-card-${griev.id}`}>
                      <CardHeader>
                        <CardTitle>{griev.subject}</CardTitle>
                        <Badge variant={griev.status === 'resolved' ? 'success' : griev.status === 'in_progress' ? 'default' : 'destructive'}>
                          {griev.status === 'resolved' ? 'सोडवले' : griev.status === 'in_progress' ? 'प्रगतीपथावर' : 'प्रलंबित'}
                        </Badge>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm mb-4">{griev.description}</p>
                        {griev.status !== 'resolved' && (
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="outline" className="w-full" data-testid={`update-grievance-${griev.id}`}>
                                अद्यतनित करा
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>तक्रार अद्यतनित करा</DialogTitle>
                              </DialogHeader>
                              <div className="space-y-4">
                                <div>
                                  <Label>स्थिती</Label>
                                  <Select
                                    value={grievanceUpdate.status}
                                    onValueChange={(value) => setGrievanceUpdate({ ...grievanceUpdate, status: value })}
                                  >
                                    <SelectTrigger>
                                      <SelectValue placeholder="स्थिती निवडा" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="pending">प्रलंबित</SelectItem>
                                      <SelectItem value="in_progress">प्रगतीपथावर</SelectItem>
                                      <SelectItem value="resolved">सोडवले</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div>
                                  <Label>प्रतिसाद</Label>
                                  <Textarea
                                    value={grievanceUpdate.admin_response}
                                    onChange={(e) => setGrievanceUpdate({ ...grievanceUpdate, admin_response: e.target.value })}
                                    rows={4}
                                  />
                                </div>
                                <Button onClick={() => handleUpdateGrievance(griev.id)} className="w-full">
                                  जतन करा
                                </Button>
                              </div>
                            </DialogContent>
                          </Dialog>
                        )}
                        {griev.adminResponse && (
                          <div className="mt-4 p-3 bg-gray-100 rounded">
                            <p className="text-sm font-semibold">प्रतिसाद:</p>
                            <p className="text-sm">{griev.adminResponse}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </div>
          )}

          {activeTab === 'properties' && (
          <div className="tab-content">
            <div className="properties-section">
              <div className="section-header">
                <h2 className="section-title">मालमत्ता व्यवस्थापन</h2>
                <Button onClick={handleImportProperties} data-testid="import-properties-button">
                  मालमत्ता आयात करा
                </Button>
              </div>
              <div className="table-container">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>सर्वे क्र.</TableHead>
                      <TableHead>मालकाचे नाव</TableHead>
                      <TableHead>रस्त्याचे नाव</TableHead>
                      <TableHead>क्षेत्रफळ (चौ.फू.)</TableHead>
                      <TableHead>कर रक्कम</TableHead>
                      <TableHead>स्थिती</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {properties.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center">कोणतीही मालमत्ता नाही</TableCell>
                      </TableRow>
                    ) : (
                      properties.slice(0, 50).map((prop) => (
                        <TableRow key={prop.id}>
                          <TableCell>{prop.surveyNumber || prop.survey_number}</TableCell>
                          <TableCell>{prop.ownerName || prop.owner_name}</TableCell>
                          <TableCell>{prop.streetName || prop.street_name}</TableCell>
                          <TableCell>{prop.areaSqft || prop.area_sqft}</TableCell>
                          <TableCell>₹{prop.taxAmount || prop.tax_amount}</TableCell>
                          <TableCell>
                            <Badge variant={prop.paymentStatus === 'paid' || prop.payment_status === 'paid' ? 'success' : 'destructive'}>
                              {(prop.paymentStatus === 'paid' || prop.payment_status === 'paid') ? 'भरले' : 'प्रलंबित'}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
                {properties.length > 50 && (
                  <p className="text-center mt-4 text-sm text-gray-600">
                    पहिली 50 नोंदी दाखवल्या आहेत. एकूण: {properties.length}
                  </p>
                )}
              </div>
            </div>
          </div>
          )}

          {activeTab === 'users' && (
          <div className="tab-content">
            <div className="users-section">
              <div className="section-header">
                <h2 className="section-title">वापरकर्ते व्यवस्थापन</h2>
                <Dialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen}>
                  <DialogTrigger asChild>
                    <Button onClick={() => {
                      setEditingUser(null);
                      setUserForm({ email: '', password: '', fullName: '', phone: '', role: 'user' });
                    }}>
                      नवीन वापरकर्ता जोडा
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>{editingUser ? 'वापरकर्ता संपादित करा' : 'नवीन वापरकर्ता जोडा'}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label>पूर्ण नाव</Label>
                        <Input
                          value={userForm.fullName}
                          onChange={(e) => setUserForm({ ...userForm, fullName: e.target.value })}
                          placeholder="पूर्ण नाव"
                        />
                      </div>
                      <div>
                        <Label>ईमेल</Label>
                        <Input
                          type="email"
                          value={userForm.email}
                          onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                          placeholder="email@example.com"
                          disabled={!!editingUser}
                        />
                      </div>
                      {!editingUser && (
                        <div>
                          <Label>पासवर्ड</Label>
                          <Input
                            type="password"
                            value={userForm.password}
                            onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                            placeholder="पासवर्ड"
                          />
                        </div>
                      )}
                      <div>
                        <Label>फोन</Label>
                        <Input
                          value={userForm.phone}
                          onChange={(e) => setUserForm({ ...userForm, phone: e.target.value })}
                          placeholder="फोन नंबर"
                        />
                      </div>
                      <div>
                        <Label>भूमिका</Label>
                        <Select
                          value={userForm.role}
                          onValueChange={(value) => setUserForm({ ...userForm, role: value })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="user">वापरकर्ता</SelectItem>
                            <SelectItem value="admin">प्रशासक</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button
                        onClick={editingUser ? handleEditUser : handleAddUser}
                        className="w-full"
                      >
                        {editingUser ? 'अद्यतनित करा' : 'जोडा'}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
              <div className="table-container">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>नाव</TableHead>
                      <TableHead>ईमेल</TableHead>
                      <TableHead>फोन</TableHead>
                      <TableHead>भूमिका</TableHead>
                      <TableHead>नोंदणी तारीख</TableHead>
                      <TableHead>क्रिया</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center">कोणतेही वापरकर्ते नाहीत</TableCell>
                      </TableRow>
                    ) : (
                      users.map((u) => (
                        <TableRow key={u.id}>
                          <TableCell>{u.fullName || u.full_name}</TableCell>
                          <TableCell>{u.email}</TableCell>
                          <TableCell>{u.phone}</TableCell>
                          <TableCell>
                            <Badge variant={u.role === 'admin' ? 'default' : 'secondary'}>
                              {u.role === 'admin' ? 'प्रशासक' : 'वापरकर्ता'}
                            </Badge>
                          </TableCell>
                          <TableCell>{new Date(u.createdAt || u.created_at).toLocaleDateString('en-IN')}</TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => openEditUserDialog(u)}
                              >
                                संपादित करा
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleDeleteUser(u.id)}
                              >
                                हटवा
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
          )}

          {activeTab === 'birth' && (
          <div className="tab-content">
            <div className="birth-registrations-section">
              <h2 className="section-title">जन्म नोंदणी</h2>
              <div className="cards-grid">
                {birthRegistrations.length === 0 ? (
                  <p className="no-data">कोणतीही जन्म नोंदणी नाही</p>
                ) : (
                  birthRegistrations.map((reg) => (
                    <Card key={reg.id}>
                      <CardHeader>
                        <CardTitle>{reg.childName}</CardTitle>
                        <CardDescription>{reg.childNameMarathi}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <p><strong>जन्म तारीख:</strong> {new Date(reg.dateOfBirth).toLocaleDateString('en-IN')}</p>
                          <p><strong>लिंग:</strong> {reg.gender === 'male' ? 'पुरुष' : 'स्त्री'}</p>
                          <p><strong>वडिलांचे नाव:</strong> {reg.fatherName}</p>
                          <p><strong>आईचे नाव:</strong> {reg.motherName}</p>
                          <p><strong>जन्म स्थान:</strong> {reg.placeOfBirth}</p>
                          <Badge variant={reg.status === 'approved' ? 'success' : reg.status === 'rejected' ? 'destructive' : 'default'}>
                            {reg.status === 'approved' ? 'मंजूर' : reg.status === 'rejected' ? 'नाकारले' : 'प्रलंबित'}
                          </Badge>
                          {reg.registrationNumber && (
                            <p className="text-sm text-gray-600">नोंदणी क्र.: {reg.registrationNumber}</p>
                          )}
                          {reg.status === 'pending' && (
                            <div className="flex gap-2 mt-4">
                              <Button
                                size="sm"
                                onClick={() => handleApproveRejectBirth(reg.id, 'approved')}
                                className="flex-1"
                              >
                                मंजूर करा
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleApproveRejectBirth(reg.id, 'rejected')}
                                className="flex-1"
                              >
                                नाकारा
                              </Button>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </div>
          )}

          {activeTab === 'death' && (
          <div className="tab-content">
            <div className="death-registrations-section">
              <h2 className="section-title">मृत्यू नोंदणी</h2>
              <div className="cards-grid">
                {deathRegistrations.length === 0 ? (
                  <p className="no-data">कोणतीही मृत्यू नोंदणी नाही</p>
                ) : (
                  deathRegistrations.map((reg) => (
                    <Card key={reg.id}>
                      <CardHeader>
                        <CardTitle>{reg.deceasedName}</CardTitle>
                        <CardDescription>{reg.deceasedNameMarathi}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <p><strong>मृत्यू तारीख:</strong> {new Date(reg.dateOfDeath).toLocaleDateString('en-IN')}</p>
                          <p><strong>वय:</strong> {reg.age} वर्षे</p>
                          <p><strong>लिंग:</strong> {reg.gender === 'male' ? 'पुरुष' : 'स्त्री'}</p>
                          <p><strong>मृत्यूचे ठिकाण:</strong> {reg.placeOfDeath}</p>
                          <p><strong>मृत्यूचे कारण:</strong> {reg.causeOfDeath}</p>
                          <p><strong>नातेवाईक:</strong> {reg.relativeName} ({reg.relationWithDeceased})</p>
                          <Badge variant={reg.status === 'approved' ? 'success' : reg.status === 'rejected' ? 'destructive' : 'default'}>
                            {reg.status === 'approved' ? 'मंजूर' : reg.status === 'rejected' ? 'नाकारले' : 'प्रलंबित'}
                          </Badge>
                          {reg.registrationNumber && (
                            <p className="text-sm text-gray-600">नोंदणी क्र.: {reg.registrationNumber}</p>
                          )}
                          {reg.status === 'pending' && (
                            <div className="flex gap-2 mt-4">
                              <Button
                                size="sm"
                                onClick={() => handleApproveRejectDeath(reg.id, 'approved')}
                                className="flex-1"
                              >
                                मंजूर करा
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleApproveRejectDeath(reg.id, 'rejected')}
                                className="flex-1"
                              >
                                नाकारा
                              </Button>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </div>
          )}

          {activeTab === 'marriage' && (
          <div className="tab-content">
            <div className="marriage-registrations-section">
              <h2 className="section-title">विवाह नोंदणी</h2>
              <div className="cards-grid">
                {marriageRegistrations.length === 0 ? (
                  <p className="no-data">कोणतीही विवाह नोंदणी नाही</p>
                ) : (
                  marriageRegistrations.map((reg) => (
                    <Card key={reg.id}>
                      <CardHeader>
                        <CardTitle>विवाह नोंदणी</CardTitle>
                        <CardDescription>
                          {reg.groomName} आणि {reg.brideName}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div>
                            <p className="font-semibold">वर माहिती:</p>
                            <p>{reg.groomName} ({reg.groomNameMarathi})</p>
                            <p>वय: {reg.groomAge}, वडील: {reg.groomFatherName}</p>
                          </div>
                          <div>
                            <p className="font-semibold">वधू माहिती:</p>
                            <p>{reg.brideName} ({reg.brideNameMarathi})</p>
                            <p>वय: {reg.brideAge}, वडील: {reg.brideFatherName}</p>
                          </div>
                          <p><strong>विवाह तारीख:</strong> {new Date(reg.marriageDate).toLocaleDateString('en-IN')}</p>
                          <p><strong>विवाह स्थान:</strong> {reg.marriagePlace}</p>
                          <Badge variant={reg.status === 'approved' ? 'success' : reg.status === 'rejected' ? 'destructive' : 'default'}>
                            {reg.status === 'approved' ? 'मंजूर' : reg.status === 'rejected' ? 'नाकारले' : 'प्रलंबित'}
                          </Badge>
                          {reg.registrationNumber && (
                            <p className="text-sm text-gray-600">नोंदणी क्र.: {reg.registrationNumber}</p>
                          )}
                          {reg.status === 'pending' && (
                            <div className="flex gap-2 mt-4">
                              <Button
                                size="sm"
                                onClick={() => handleApproveRejectMarriage(reg.id, 'approved')}
                                className="flex-1"
                              >
                                मंजूर करा
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleApproveRejectMarriage(reg.id, 'rejected')}
                                className="flex-1"
                              >
                                नाकारा
                              </Button>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;
