import React, { useState } from 'react';
import axios from 'axios';
import { X, ArrowRight, ArrowLeft, Calendar, MapPin, User, Phone, Home, Building2 } from 'lucide-react';
import { toast } from 'sonner';
import '../styles/BookingModal.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const BookingModal = ({ service, onClose }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    customer_name: '',
    phone: '',
    service_id: service?.id || '',
    service_name: service?.name || '',
    gender: '',
    service_type: '',
    date: '',
    time_slot: '',
    pincode: ''
  });
  const [loading, setLoading] = useState(false);

  const timeSlots = [
    '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
    '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM',
    '05:00 PM', '06:00 PM', '07:00 PM', '08:00 PM'
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateStep = () => {
    if (step === 1 && !formData.gender) {
      toast.error('Please select gender');
      return false;
    }
    if (step === 2 && !formData.service_type) {
      toast.error('Please select service type');
      return false;
    }
    if (step === 3 && (!formData.date || !formData.time_slot)) {
      toast.error('Please select date and time');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep()) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    setStep(step - 1);
  };

  const handleSubmit = async () => {
    if (!formData.customer_name || !formData.phone || !formData.pincode) {
      toast.error('Please fill all required fields');
      return;
    }

    setLoading(true);
    try {
      // Validate pincode
      const pincodeResponse = await axios.get(`${API}/validate-pincode?pincode=${formData.pincode}`);
      
      if (!pincodeResponse.data.valid) {
        toast.error('Service only available in Hyderabad. Please enter a valid Hyderabad pincode.');
        setLoading(false);
        return;
      }

      // Create booking
      await axios.post(`${API}/bookings`, formData);

      // Get WhatsApp link
      const whatsappResponse = await axios.get(`${API}/bookings/whatsapp-link`, {
        params: formData
      });

      toast.success('Booking created! Opening WhatsApp...');
      
      // Open WhatsApp
      setTimeout(() => {
        window.open(whatsappResponse.data.whatsapp_link, '_blank');
        onClose();
      }, 1000);

    } catch (error) {
      console.error('Booking error:', error);
      toast.error(error.response?.data?.detail || 'Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content glass-card" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          <X size={24} />
        </button>

        <div className="modal-header">
          <h3 className="modal-title">{service?.name}</h3>
          <div className="step-indicator">
            <span className={step >= 1 ? 'active' : ''}>1</span>
            <div className="step-line" />
            <span className={step >= 2 ? 'active' : ''}>2</span>
            <div className="step-line" />
            <span className={step >= 3 ? 'active' : ''}>3</span>
            <div className="step-line" />
            <span className={step >= 4 ? 'active' : ''}>4</span>
          </div>
        </div>

        <div className="modal-body">
          {step === 1 && (
            <div className="step-content fade-in-up">
              <h4 className="step-title">Select Gender</h4>
              <div className="gender-options">
                {['Male', 'Female', 'Other'].map(gender => (
                  <button
                    key={gender}
                    className={`option-button ${formData.gender === gender ? 'selected' : ''}`}
                    onClick={() => handleInputChange('gender', gender)}
                  >
                    <User size={20} />
                    <span>{gender}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="step-content fade-in-up">
              <h4 className="step-title">Choose Service Type</h4>
              <div className="service-type-options">
                <button
                  className={`option-button ${formData.service_type === 'home' ? 'selected' : ''}`}
                  onClick={() => handleInputChange('service_type', 'home')}
                >
                  <Home size={24} />
                  <span>Home Service</span>
                  <p>We come to you</p>
                </button>
                <button
                  className={`option-button ${formData.service_type === 'salon' ? 'selected' : ''}`}
                  onClick={() => handleInputChange('service_type', 'salon')}
                >
                  <Building2 size={24} />
                  <span>Salon Visit</span>
                  <p>Visit our premium salon</p>
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="step-content fade-in-up">
              <h4 className="step-title">Select Date & Time</h4>
              <div className="datetime-selection">
                <div className="input-group">
                  <label>
                    <Calendar size={18} />
                    Date
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => handleInputChange('date', e.target.value)}
                    className="glass-input"
                  />
                </div>
                
                <div className="input-group">
                  <label>Time Slot</label>
                  <div className="time-slots">
                    {timeSlots.map(slot => (
                      <button
                        key={slot}
                        className={`time-slot ${formData.time_slot === slot ? 'selected' : ''}`}
                        onClick={() => handleInputChange('time_slot', slot)}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="step-content fade-in-up">
              <h4 className="step-title">Your Details</h4>
              <div className="contact-form">
                <div className="input-group">
                  <label>
                    <User size={18} />
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={formData.customer_name}
                    onChange={(e) => handleInputChange('customer_name', e.target.value)}
                    className="glass-input"
                    placeholder="Enter your name"
                  />
                </div>

                <div className="input-group">
                  <label>
                    <Phone size={18} />
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="glass-input"
                    placeholder="Enter your phone number"
                  />
                </div>

                <div className="input-group">
                  <label>
                    <MapPin size={18} />
                    Pincode
                  </label>
                  <input
                    type="text"
                    value={formData.pincode}
                    onChange={(e) => handleInputChange('pincode', e.target.value)}
                    className="glass-input"
                    placeholder="Hyderabad pincode only"
                    maxLength={6}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          {step > 1 && (
            <button className="secondary-button" onClick={handleBack}>
              <ArrowLeft size={18} />
              <span>Back</span>
            </button>
          )}
          
          {step < 4 ? (
            <button className="primary-button" onClick={handleNext}>
              <span>Next</span>
              <ArrowRight size={18} />
            </button>
          ) : (
            <button 
              className="primary-button" 
              onClick={handleSubmit}
              disabled={loading}
            >
              <span>{loading ? 'Processing...' : 'Confirm Booking'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingModal;
