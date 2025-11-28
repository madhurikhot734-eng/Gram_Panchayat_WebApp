import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card } from './ui/card';

const API_URL = process.env.REACT_APP_BACKEND_URL;

function PaymentModal({ isOpen, onClose, paymentDetails, token, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [receiptData, setReceiptData] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [cardNumber, setCardNumber] = useState('');
  const [upiId, setUpiId] = useState('');

  if (!paymentDetails) return null;

  const { amount, type, itemId, itemName } = paymentDetails;

  const handleDownloadReceipt = () => {
    if (!receiptData || !receiptData.receiptNumber) {
      toast.error('पावती उपलब्ध नाही');
      return;
    }

    // Create receipt content
    const receiptContent = `
==============================================
      ग्रामपंचायत तळंदगे
      कर भुगतान पावती
==============================================

पावती क्रमांक: ${receiptData.receiptNumber}
तारीख: ${new Date().toLocaleDateString('en-IN')}

${type === 'property' ? 'मालमत्ता' : 'पाणी कनेक्शन'}: ${itemName || itemId}
रक्कम: ₹${amount}
भुगतान पद्धत: ${paymentMethod === 'upi' ? 'UPI' : paymentMethod === 'card' ? 'Card' : paymentMethod === 'netbanking' ? 'Net Banking' : 'Wallet'}
व्यवहार क्रमांक: ${receiptData.transactionId || 'N/A'}

स्थिती: भुगतान यशस्वी ✓

==============================================
धन्यवाद!
==============================================
    `;

    // Create blob and download
    const blob = new Blob([receiptContent], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt_${receiptData.receiptNumber}.txt`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
    
    toast.success('पावती डाउनलोड झाली!');
  };

  const handleClose = () => {
    setPaymentSuccess(false);
    setReceiptData(null);
    setProcessing(false);
    setLoading(false);
    setCardNumber('');
    setUpiId('');
    onClose();
  };

  const handlePayment = async () => {
    // Validation
    if (paymentMethod === 'card' && cardNumber.length < 16) {
      toast.error('कृपया वैध कार्ड नंबर प्रविष्ट करा');
      return;
    }

    if (paymentMethod === 'upi' && !upiId) {
      toast.error('कृपया UPI ID प्रविष्ट करा');
      return;
    }

    setLoading(true);
    setProcessing(true);

    try {
      // Simulate payment processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Call backend payment API
      const endpoint = type === 'property' 
        ? `/api/properties/pay-tax/${itemId}`
        : `/api/water-connections/pay-tax/${itemId}`;

      const response = await axios.post(
        `${API_URL}${endpoint}`,
        {
          paymentMethod,
          transactionId: `TXN${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
          cardLast4: paymentMethod === 'card' ? cardNumber.slice(-4) : null,
          upiId: paymentMethod === 'upi' ? upiId : null
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      setProcessing(false);
      setPaymentSuccess(true);
      setReceiptData(response.data);
      
      toast.success('✅ ' + (response.data.message || 'भुगतान यशस्वी!'));
      
      // Show receipt info
      if (response.data.receiptNumber) {
        toast.success(`पावती क्रमांक: ${response.data.receiptNumber}`);
      }

      if (onSuccess) {
        onSuccess(response.data);
      }

    } catch (error) {
      setProcessing(false);
      toast.error(error.response?.data?.error || 'भुगतान अयशस्वी');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center text-xl">
            {paymentSuccess ? '✅ भुगतान यशस्वी!' : processing ? '⏳ प्रक्रिया सुरू आहे...' : '💳 ऑनलाइन भुगतान'}
          </DialogTitle>
        </DialogHeader>

        {processing ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-orange-500 mx-auto mb-4"></div>
            <p className="text-lg mb-2">भुगतान प्रक्रिया सुरू आहे...</p>
            <p className="text-sm text-gray-500">कृपया प्रतीक्षा करा</p>
          </div>
        ) : paymentSuccess ? (
          <div className="text-center py-6">
            <div className="text-6xl mb-4">✅</div>
            <h3 className="text-2xl font-bold text-green-600 mb-2">भुगतान यशस्वी!</h3>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
              <p className="text-sm text-gray-600 mb-2">पावती क्रमांक</p>
              <p className="text-lg font-bold text-green-700">{receiptData?.receiptNumber}</p>
            </div>
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4 text-left">
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">रक्कम:</span>
                <span className="font-bold">₹{amount}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-600">{type === 'property' ? 'मालमत्ता' : 'पाणी कनेक्शन'}:</span>
                <span className="font-medium">{itemName || itemId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">तारीख:</span>
                <span className="font-medium">{new Date().toLocaleDateString('mr-IN')}</span>
              </div>
            </div>
            <div className="space-y-2">
              <Button
                onClick={handleDownloadReceipt}
                className="w-full bg-orange-500 hover:bg-orange-600"
              >
                📄 पावती डाउनलोड करा
              </Button>
              <Button
                onClick={handleClose}
                variant="outline"
                className="w-full"
              >
                बंद करा
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Payment Summary */}
            <Card className="p-4 bg-gradient-to-r from-orange-50 to-orange-100 border-orange-200">
              <div className="space-y-2">
                <p className="text-sm text-gray-700">
                  <strong>मालमत्ता/सेवा:</strong> {itemName}
                </p>
                <p className="text-2xl font-bold text-orange-900">
                  ₹{amount}
                </p>
                <p className="text-xs text-gray-600">
                  {type === 'property' ? 'घर कर' : 'पाणी कर'}
                </p>
              </div>
            </Card>

            {/* Payment Method Selection */}
            <div className="space-y-3">
              <Label className="text-base font-semibold">भुगतान पद्धत निवडा:</Label>
              
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setPaymentMethod('upi')}
                  className={`p-4 border-2 rounded-lg text-center transition-all ${
                    paymentMethod === 'upi'
                      ? 'border-orange-500 bg-orange-50 shadow-md'
                      : 'border-gray-200 hover:border-orange-300'
                  }`}
                >
                  <div className="text-3xl mb-2">📱</div>
                  <div className="font-semibold">UPI</div>
                  <div className="text-xs text-gray-500">Google Pay, PhonePe</div>
                </button>

                <button
                  onClick={() => setPaymentMethod('card')}
                  className={`p-4 border-2 rounded-lg text-center transition-all ${
                    paymentMethod === 'card'
                      ? 'border-orange-500 bg-orange-50 shadow-md'
                      : 'border-gray-200 hover:border-orange-300'
                  }`}
                >
                  <div className="text-3xl mb-2">💳</div>
                  <div className="font-semibold">Card</div>
                  <div className="text-xs text-gray-500">Debit/Credit</div>
                </button>

                <button
                  onClick={() => setPaymentMethod('netbanking')}
                  className={`p-4 border-2 rounded-lg text-center transition-all ${
                    paymentMethod === 'netbanking'
                      ? 'border-orange-500 bg-orange-50 shadow-md'
                      : 'border-gray-200 hover:border-orange-300'
                  }`}
                >
                  <div className="text-3xl mb-2">🏦</div>
                  <div className="font-semibold">Net Banking</div>
                  <div className="text-xs text-gray-500">All Banks</div>
                </button>

                <button
                  onClick={() => setPaymentMethod('wallet')}
                  className={`p-4 border-2 rounded-lg text-center transition-all ${
                    paymentMethod === 'wallet'
                      ? 'border-orange-500 bg-orange-50 shadow-md'
                      : 'border-gray-200 hover:border-orange-300'
                  }`}
                >
                  <div className="text-3xl mb-2">👛</div>
                  <div className="font-semibold">Wallet</div>
                  <div className="text-xs text-gray-500">Paytm, PhonePe</div>
                </button>
              </div>
            </div>

            {/* Payment Details Input */}
            <div className="space-y-3">
              {paymentMethod === 'upi' && (
                <div>
                  <Label htmlFor="upiId">UPI ID</Label>
                  <Input
                    id="upiId"
                    placeholder="yourname@paytm"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="mt-1"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    डेमो: कोणतेही UPI ID वापरा (test@paytm)
                  </p>
                </div>
              )}

              {paymentMethod === 'card' && (
                <div>
                  <Label htmlFor="cardNumber">Card Number</Label>
                  <Input
                    id="cardNumber"
                    placeholder="1234 5678 9012 3456"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').slice(0, 16))}
                    maxLength="16"
                    className="mt-1"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    डेमो: कोणतेही 16 अंकी नंबर (4111111111111111)
                  </p>
                </div>
              )}

              {paymentMethod === 'netbanking' && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded">
                  <p className="text-sm text-blue-900">
                    तुम्हाला तुमच्या बँकेच्या पेजवर पुनर्निर्देशित केले जाईल
                  </p>
                </div>
              )}

              {paymentMethod === 'wallet' && (
                <div className="p-4 bg-purple-50 border border-purple-200 rounded">
                  <p className="text-sm text-purple-900">
                    तुमच्या वॉलेट अॅपमध्ये भुगतान करा
                  </p>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4 border-t">
              <Button
                onClick={handlePayment}
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700"
              >
                {loading ? 'प्रक्रिया सुरू आहे...' : `₹${amount} भरा`}
              </Button>
              <Button
                onClick={onClose}
                variant="outline"
                disabled={loading}
              >
                रद्द करा
              </Button>
            </div>

            <p className="text-xs text-center text-gray-500">
              🔒 सुरक्षित भुगतान | हे डेमो भुगतान आहे
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default PaymentModal;
