import React from 'react';
import { MessageCircle } from 'lucide-react';
import '../styles/FloatingWhatsApp.css';

const FloatingWhatsApp = () => {
  const handleWhatsAppClick = () => {
    const message = encodeURIComponent("Hi! I'd like to book an appointment with Mohin Khan.");
    const whatsappNumber = "919876543210"; // Replace with actual number
    window.open(`https://wa.me/${whatsappNumber}?text=${message}`, '_blank');
  };

  return (
    <button className="floating-whatsapp" onClick={handleWhatsAppClick}>
      <MessageCircle size={28} />
      <span className="whatsapp-pulse"></span>
    </button>
  );
};

export default FloatingWhatsApp;
