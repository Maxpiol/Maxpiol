import React, { useState } from 'react';
import axios from 'axios';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import { toast } from 'sonner';
import '../styles/Contact.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    pincode: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post(`${API}/contact`, formData);
      toast.success('Message sent! Opening WhatsApp...');
      
      setTimeout(() => {
        window.open(response.data.whatsapp_link, '_blank');
        setFormData({
          name: '',
          email: '',
          phone: '',
          pincode: '',
          message: ''
        });
      }, 1000);
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error(error.response?.data?.detail || 'Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="contact-section">
      <div className="contact-container">
        <div className="section-header fade-in-up">
          <h2 className="section-title">
            Get In <span className="gradient-text">Touch</span>
          </h2>
          <p className="section-subtitle">
            Let's create your perfect look together
          </p>
        </div>

        <div className="contact-content">
          <div className="contact-info">
            <div className="info-card glass-card">
              <div className="info-icon">
                <MapPin size={24} />
              </div>
              <h4>Location</h4>
              <p>Hyderabad, Telangana</p>
            </div>

            <div className="info-card glass-card">
              <div className="info-icon">
                <Phone size={24} />
              </div>
              <h4>Phone</h4>
              <p>+91 98765 43210</p>
            </div>

            <div className="info-card glass-card">
              <div className="info-icon">
                <Mail size={24} />
              </div>
              <h4>Email</h4>
              <p>contact@mohinkhan.com</p>
            </div>

            <div className="map-container glass-card">
              <div className="map-glow"></div>
              <h4>Serving Hyderabad</h4>
              <p>Premium grooming services across all Hyderabad locations</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="contact-form glass-card">
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="glass-input"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="glass-input"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="glass-input"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="pincode">Pincode</label>
              <input
                type="text"
                id="pincode"
                name="pincode"
                value={formData.pincode}
                onChange={handleChange}
                className="glass-input"
                maxLength={6}
                placeholder="Hyderabad pincode only"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="message">Message (Optional)</label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                className="glass-input"
                rows={4}
              />
            </div>

            <button type="submit" className="primary-button submit-btn" disabled={loading}>
              <Send size={18} />
              <span>{loading ? 'Sending...' : 'Send Message'}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Contact;
