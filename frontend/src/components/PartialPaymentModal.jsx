import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';

const API_URL = process.env.REACT_APP_BACKEND_URL;

function PartialPaymentModal({ isOpen, onClose, property, familyMembers, token, onSuccess }) {
  const [contributions, setContributions] = useState([]);
  const [loading, setLoading] = useState(false);

  // Early return if no property
  if (!property) {
    return null;
  }

  // Get property values with fallbacks
  const propertyNumber = property.property_number || property.propertyNumber || 'N/A';
  const taxAmount = property.tax_amount || property.taxAmount || 0;

  useEffect(() => {
    if (isOpen && familyMembers && familyMembers.length > 0) {
      // Initialize contributions for each family member
      const initialContributions = familyMembers.map(member => ({
        userId: member.id,
        userName: member.fullName || member.full_name || 'Unknown',
        amount: 0
      }));
      setContributions(initialContributions);
    }
  }, [isOpen, familyMembers]);

  const handleAmountChange = (userId, value) => {
    setContributions(prev =>
      prev.map(c =>
        c.userId === userId ? { ...c, amount: parseFloat(value) || 0 } : c
      )
    );
  };

  const getTotalContributed = () => {
    return contributions.reduce((sum, c) => sum + parseFloat(c.amount || 0), 0);
  };

  const getRemainingAmount = () => {
    return taxAmount - getTotalContributed();
  };

  const handleSubmit = async () => {
    const total = getTotalContributed();
    
    if (Math.abs(total - taxAmount) > 0.01) {
      toast.error(`एकूण रक्कम ₹${taxAmount} असावी. सध्या: ₹${total}`);
      return;
    }

    // Filter only members who are contributing
    const activeContributions = contributions.filter(c => c.amount > 0);
    
    if (activeContributions.length === 0) {
      toast.error('किमान एक सदस्याने योगदान दिले पाहिजे');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        `${API_URL}/api/payments/properties/pay-tax/${property.id}/partial`,
        { contributions: activeContributions },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      toast.success(response.data.message || 'आंशिक भुगतान यशस्वी!');
      
      if (onSuccess) {
        onSuccess(response.data);
      }
      
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.error || 'भुगतान अयशस्वी');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>आंशिक कर भुगतान (Split Payment)</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-gray-700">
              <strong>मालमत्ता:</strong> {propertyNumber}
            </p>
            <p className="text-lg font-bold text-blue-900">
              एकूण कर रक्कम: ₹{taxAmount}
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="font-semibold">कुटुंब सदस्यांचे योगदान:</h3>
            
            {contributions && contributions.length > 0 ? contributions.map((contrib) => (
              <div key={contrib.userId} className="flex items-center gap-4 p-3 bg-gray-50 rounded">
                <div className="flex-1">
                  <Label className="text-sm">{contrib.userName}</Label>
                </div>
                <div className="w-32">
                  <Input
                    type="number"
                    placeholder="₹ 0"
                    value={contrib.amount || ''}
                    onChange={(e) => handleAmountChange(contrib.userId, e.target.value)}
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>
            )) : (
              <p className="text-sm text-gray-500">कुटुंब सदस्य लोड करत आहे...</p>
            )}
          </div>

          <div className="border-t pt-4">
            <div className="flex justify-between text-lg font-semibold">
              <span>एकूण भरलेली रक्कम:</span>
              <span className={getTotalContributed() === taxAmount ? 'text-green-600' : 'text-orange-600'}>
                ₹{getTotalContributed().toFixed(2)}
              </span>
            </div>
            
            {getRemainingAmount() !== 0 && (
              <div className="flex justify-between text-sm mt-2">
                <span>उर्वरित रक्कम:</span>
                <span className="text-red-600">₹{getRemainingAmount().toFixed(2)}</span>
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              onClick={handleSubmit}
              disabled={loading || getTotalContributed() !== taxAmount}
              className="flex-1"
            >
              {loading ? 'भुगतान करत आहे...' : 'भुगतान करा'}
            </Button>
            <Button
              onClick={onClose}
              variant="outline"
              disabled={loading}
            >
              रद्द करा
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default PartialPaymentModal;
