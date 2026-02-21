import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, Clock, Sparkles } from 'lucide-react';
import BookingModal from './BookingModal';
import '../styles/Services.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Services = () => {
  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await axios.get(`${API}/services`);
      setServices(response.data);
    } catch (error) {
      console.error('Error fetching services:', error);
    }
  };

  const handleServiceClick = (service) => {
    setSelectedService(service);
    setBookingModalOpen(true);
  };

  const heroServices = services.filter(s => s.is_hero);
  const regularServices = services.filter(s => !s.is_hero);

  return (
    <section id="services" className="services-section">
      <div className="services-container">
        <div className="section-header fade-in-up">
          <h2 className="section-title">
            Premium <span className="gradient-text">Services</span>
          </h2>
          <p className="section-subtitle">
            Luxury grooming experiences tailored to perfection
          </p>
        </div>

        {/* Hero Services */}
        <div className="hero-services">
          {heroServices.map((service, index) => (
            <div 
              key={service.id} 
              className="service-card hero-card glass-card"
              style={{ animationDelay: `${index * 0.1}s` }}
              onClick={() => handleServiceClick(service)}
            >
              <div className="card-glow" />
              <div className="service-icon-img">
                <img src={service.icon_url} alt={service.name} />
                <div className="icon-overlay" />
              </div>
              <h3 className="service-name">{service.name}</h3>
              <p className="service-description">{service.description}</p>
              <div className="service-meta">
                <div className="meta-item">
                  <Clock size={16} />
                  <span>{service.duration}</span>
                </div>
              </div>
              <button className="service-cta">
                <Calendar size={16} />
                <span>Book Now</span>
              </button>
            </div>
          ))}
        </div>

        {/* Regular Services Grid */}
        <div className="services-grid">
          {regularServices.map((service, index) => (
            <div 
              key={service.id} 
              className="service-card glass-card"
              style={{ animationDelay: `${(index + heroServices.length) * 0.05}s` }}
              onClick={() => handleServiceClick(service)}
            >
              <div className="service-icon-small">
                <img src={service.icon_url} alt={service.name} />
              </div>
              <h4 className="service-name">{service.name}</h4>
              <p className="service-description">{service.description}</p>
              <div className="service-meta">
                <div className="meta-item">
                  <Clock size={14} />
                  <span>{service.duration}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {bookingModalOpen && (
        <BookingModal 
          service={selectedService}
          onClose={() => setBookingModalOpen(false)}
        />
      )}
    </section>
  );
};

export default Services;
