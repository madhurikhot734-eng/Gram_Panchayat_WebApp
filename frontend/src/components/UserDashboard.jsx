import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';
import Sidebar from './Sidebar';
import UserProfile from './UserProfile';
import PartialPaymentModal from './PartialPaymentModal';
import PaymentModal from './PaymentModal';

const API_URL = process.env.REACT_APP_BACKEND_URL;

function UserDashboard({ user, onLogout, token }) {
  const [properties, setProperties] = useState([]);
  const [waterConnections, setWaterConnections] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('taxes');
  const [stats, setStats] = useState(null);
  const [partialPaymentModal, setPartialPaymentModal] = useState({ 
    isOpen: false, 
    property: null 
  });
  const [paymentModal, setPaymentModal] = useState({
    isOpen: false,
    details: null
  });
  const [familyMembers, setFamilyMembers] = useState([]);

  const [certificateForm, setCertificateForm] = useState({
    certificate_type: 'birth',
    applicant_name: user.full_name,
    details: {}
  });

  const [grievanceForm, setGrievanceForm] = useState({
    subject: '',
    description: ''
  });

  const [houseNumberForm, setHouseNumberForm] = useState({
    property_address: ''
  });

  useEffect(() => {
    fetchData();
    fetchStats();
    fetchFamilyMembers();
  }, []);

  const fetchData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [propsRes, waterRes, certsRes, grievRes] = await Promise.all([
        axios.get(`${API_URL}/api/properties`, { headers }),
        axios.get(`${API_URL}/api/water-connections`, { headers }),
        axios.get(`${API_URL}/api/certificates`, { headers }),
        axios.get(`${API_URL}/api/grievances`, { headers })
      ]);

      setProperties(propsRes.data);
      setWaterConnections(waterRes.data);
      setCertificates(certsRes.data);
      setGrievances(grievRes.data);
    } catch (error) {
      toast.error('डेटा लोड करताना त्रुटी');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const response = await axios.get(`${API_URL}/api/user/stats`, { headers });
      setStats(response.data);
    } catch (error) {
      console.error('Stats fetch error:', error);
    }
  };

  const fetchFamilyMembers = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const response = await axios.get(`${API_URL}/api/family/members`, { headers });
      setFamilyMembers(response.data);
    } catch (error) {
      console.error('Family members fetch error:', error);
    }
  };

  const handlePayPropertyTax = (property) => {
    setPaymentModal({
      isOpen: true,
      details: {
        amount: property.tax_amount || property.taxAmount,
        type: 'property',
        itemId: property.id,
        itemName: property.property_number || property.propertyNumber
      }
    });
  };

  const handlePayWaterTax = (connection) => {
    setPaymentModal({
      isOpen: true,
      details: {
        amount: connection.monthly_charge || connection.monthlyCharge || 1000,
        type: 'water',
        itemId: connection.id,
        itemName: connection.connection_number || connection.connectionNumber
      }
    });
  };

  const handleRequestCertificate = async (e) => {
    e.preventDefault();
    try {
      await axios.post(
        `${API_URL}/api/certificates/request`,
        certificateForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('प्रमाणपत्र विनंती सफलतापूर्वक पाठवली!');
      fetchData();
      setCertificateForm({ certificate_type: 'birth', applicant_name: user.full_name, details: {} });
    } catch (error) {
      toast.error('विनंती पाठविताना त्रुटी');
    }
  };

  const handleSubmitGrievance = async (e) => {
    e.preventDefault();
    try {
      await axios.post(
        `${API_URL}/api/grievances`,
        grievanceForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('तक्रार सफलतापूर्वक नोंदवली!');
      fetchData();
      setGrievanceForm({ subject: '', description: '' });
    } catch (error) {
      toast.error('तक्रार नोंदविताना त्रुटी');
    }
  };

  const handleRequestHouseNumber = async (e) => {
    e.preventDefault();
    try {
      await axios.post(
        `${API_URL}/api/house-number-requests`,
        houseNumberForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('घर क्रमांक विनंती सफलतापूर्वक पाठवली!');
      fetchData();
      setHouseNumberForm({ property_address: '' });
    } catch (error) {
      toast.error('विनंती पाठविताना त्रुटी');
    }
  };

  const handleDownloadCertificate = async (certId) => {
    try {
      const response = await axios.get(
        `${API_URL}/api/certificates/download/${certId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: 'blob'
        }
      );
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `certificate_${certId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('प्रमाणपत्र डाउनलोड होत आहे...');
    } catch (error) {
      toast.error('डाउनलोड मध्ये त्रुटी');
    }
  };

  if (loading) {
    return <div className="dashboard-loading">लोड होत आहे...</div>;
  }

  return (
    <div className="dashboard-with-sidebar">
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
          <h1 className="dashboard-content-title">नमस्कार, {user.full_name || user.fullName}</h1>
          <p className="dashboard-content-subtitle">आपल्या सेवांमध्ये स्वागत आहे</p>
        </div>

        <div className="dashboard-tabs-content">
          {activeTab === 'taxes' && (
          <div className="tab-content">
            <div className="tax-section">
              <h2 className="section-title">घरकर</h2>
              <div className="cards-grid">
                {properties.length === 0 ? (
                  <p className="no-data">कोणतीही मालमत्ता आढळली नाही</p>
                ) : (
                  properties.map((prop) => (
                    <Card key={prop.id} className="tax-card" data-testid={`property-card-${prop.id}`}>
                      <CardHeader>
                        <CardTitle>{prop.owner_name}</CardTitle>
                        <CardDescription>{prop.street_name}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="property-details">
                          <p>सर्वे क्र.: {prop.survey_number}</p>
                          <p>क्षेत्रफळ: {prop.area_sqft} चौ.फू.</p>
                          <p className="tax-amount">कर रक्कम: ₹{prop.tax_amount}</p>
                          <Badge variant={prop.paymentStatus === 'paid' ? 'success' : 'destructive'}>
                            {prop.paymentStatus === 'paid' ? 'भरले' : 'प्रलंबित'}
                          </Badge>
                        </div>
                        {prop.paymentStatus === 'pending' && (
                          <div className="mt-4 space-y-2">
                            <Button
                              onClick={() => handlePayPropertyTax(prop)}
                              className="w-full"
                              data-testid={`pay-property-tax-${prop.id}`}
                            >
                              💳 ऑनलाइन भुगतान करा
                            </Button>
                            <Button
                              onClick={() => setPartialPaymentModal({ isOpen: true, property: prop })}
                              variant="outline"
                              className="w-full"
                            >
                              आंशिक भुगतान (Split)
                            </Button>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>

              <h2 className="section-title mt-8">पाणीकर</h2>
              <div className="cards-grid">
                {waterConnections.length === 0 ? (
                  <p className="no-data">कोणतेही पाणी जोडणी नाही</p>
                ) : (
                  waterConnections.map((conn) => (
                    <Card key={conn.id} className="tax-card" data-testid={`water-connection-card-${conn.id}`}>
                      <CardHeader>
                        <CardTitle>पाणी जोडणी</CardTitle>
                        <CardDescription>क्र.: {conn.connection_number}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="property-details">
                          <p>प्रकार: {conn.connection_type}</p>
                          <p className="tax-amount">कर रक्कम: ₹{conn.tax_amount}</p>
                          <Badge variant={conn.paymentStatus === 'paid' ? 'success' : 'destructive'}>
                            {conn.paymentStatus === 'paid' ? 'भरले' : 'प्रलंबित'}
                          </Badge>
                        </div>
                        {conn.paymentStatus === 'pending' && (
                          <Button
                            onClick={() => handlePayWaterTax(conn)}
                            className="w-full mt-4"
                            data-testid={`pay-water-tax-${conn.id}`}
                          >
                            💳 ऑनलाइन भुगतान करा
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </div>
          )}

          {activeTab === 'certificates' && (
          <div className="tab-content">
            <div className="certificates-section">
              <div className="section-header">
                <h2 className="section-title">माझी प्रमाणपत्रे</h2>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button data-testid="request-certificate-button">नवीन विनंती</Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>प्रमाणपत्र विनंती</DialogTitle>
                      <DialogDescription>शुल्क: ₹20</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleRequestCertificate} className="space-y-4">
                      <div>
                        <Label>प्रमाणपत्र प्रकार</Label>
                        <Select
                          value={certificateForm.certificate_type}
                          onValueChange={(value) => setCertificateForm({ ...certificateForm, certificate_type: value })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="birth">जन्म प्रमाणपत्र</SelectItem>
                            <SelectItem value="death">मृत्यू प्रमाणपत्र</SelectItem>
                            <SelectItem value="marriage">विवाह प्रमाणपत्र</SelectItem>
                            <SelectItem value="residence">निवास प्रमाणपत्र</SelectItem>
                            <SelectItem value="income">उत्पन्न प्रमाणपत्र</SelectItem>
                            <SelectItem value="caste">जात प्रमाणपत्र</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>अर्जदाराचे नाव</Label>
                        <Input
                          value={certificateForm.applicant_name}
                          onChange={(e) => setCertificateForm({ ...certificateForm, applicant_name: e.target.value })}
                          required
                        />
                      </div>
                      <Button type="submit" className="w-full">विनंती पाठवा</Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="cards-grid">
                {certificates.length === 0 ? (
                  <p className="no-data">कोणतीही प्रमाणपत्र विनंती नाही</p>
                ) : (
                  certificates.map((cert) => (
                    <Card key={cert.id} data-testid={`certificate-card-${cert.id}`}>
                      <CardHeader>
                        <CardTitle>{cert.certificate_type}</CardTitle>
                        <CardDescription>{cert.applicant_name}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="property-details">
                          <Badge variant={cert.status === 'approved' ? 'success' : cert.status === 'rejected' ? 'destructive' : 'default'}>
                            {cert.status === 'approved' ? 'मंजूर' : cert.status === 'rejected' ? 'नाकारले' : 'प्रलंबित'}
                          </Badge>
                          {cert.status === 'approved' && (
                            <Button
                              onClick={() => handleDownloadCertificate(cert.id)}
                              className="w-full mt-4"
                              data-testid={`download-certificate-${cert.id}`}
                            >
                              डाउनलोड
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
              <div className="section-header">
                <h2 className="section-title">माझ्या तक्रारी</h2>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button data-testid="submit-grievance-button">नवीन तक्रार</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>तक्रार नोंदवा</DialogTitle>
                      <DialogDescription>आपली समस्या विस्ताराने लिहा</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmitGrievance} className="space-y-4">
                      <div>
                        <Label>विषय</Label>
                        <Input
                          value={grievanceForm.subject}
                          onChange={(e) => setGrievanceForm({ ...grievanceForm, subject: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <Label>विवरण</Label>
                        <Textarea
                          value={grievanceForm.description}
                          onChange={(e) => setGrievanceForm({ ...grievanceForm, description: e.target.value })}
                          rows={4}
                          required
                        />
                      </div>
                      <Button type="submit" className="w-full">नोंदवा</Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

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
                        <p className="text-sm">{griev.description}</p>
                        {griev.admin_response && (
                          <div className="mt-4 p-3 bg-gray-100 rounded">
                            <p className="text-sm font-semibold">प्रतिसाद:</p>
                            <p className="text-sm">{griev.admin_response}</p>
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

          {activeTab === 'requests' && (
          <div className="tab-content">
            <div className="requests-section">
              <h2 className="section-title">विनंत्या</h2>
              <div className="request-forms">
                <Card>
                  <CardHeader>
                    <CardTitle>घर क्रमांक विनंती</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleRequestHouseNumber} className="space-y-4">
                      <div>
                        <Label>मालमत्तेचा पत्ता</Label>
                        <Textarea
                          value={houseNumberForm.property_address}
                          onChange={(e) => setHouseNumberForm({ property_address: e.target.value })}
                          rows={3}
                          required
                        />
                      </div>
                      <Button type="submit" className="w-full" data-testid="request-house-number-button">
                        विनंती पाठवा
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
          )}

          {activeTab === 'profile' && (
            <UserProfile user={user} token={token} onProfileUpdate={(updatedUser) => {
              // Update user state if needed
              console.log('Profile updated:', updatedUser);
            }} />
          )}
        </div>
      </main>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={paymentModal.isOpen}
        onClose={() => setPaymentModal({ isOpen: false, details: null })}
        paymentDetails={paymentModal.details}
        token={token}
        onSuccess={() => {
          fetchData();
          fetchStats();
        }}
      />

      {/* Partial Payment Modal */}
      <PartialPaymentModal
        isOpen={partialPaymentModal.isOpen}
        onClose={() => setPartialPaymentModal({ isOpen: false, property: null })}
        property={partialPaymentModal.property}
        familyMembers={familyMembers}
        token={token}
        onSuccess={() => {
          fetchData();
          fetchStats();
        }}
      />
    </div>
  );
}

export default UserDashboard;
