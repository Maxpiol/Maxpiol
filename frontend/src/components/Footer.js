import React from 'react';
import { Instagram, Facebook, Twitter } from 'lucide-react';
import '../styles/Footer.css';

const Footer = () => {
  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-top">
          <div className="footer-brand">
            <h3 className="footer-logo">MOHIN KHAN</h3>
            <p className="footer-tagline">Elite Hair Architect</p>
            <p className="footer-description">
              Premium grooming services in Hyderabad. Where precision meets artistry.
            </p>
          </div>

          <div className="footer-links">
            <h4>Quick Links</h4>
            <button onClick={() => scrollToSection('hero')}>Home</button>
            <button onClick={() => scrollToSection('services')}>Services</button>
            <button onClick={() => scrollToSection('ai-hairstyle')}>AI Style Finder</button>
            <button onClick={() => scrollToSection('reviews')}>Reviews</button>
            <button onClick={() => scrollToSection('contact')}>Contact</button>
          </div>

          <div className="footer-contact">
            <h4>Contact</h4>
            <p>Hyderabad, Telangana</p>
            <p>+91 98765 43210</p>
            <p>contact@mohinkhan.com</p>
          </div>

          <div className="footer-social">
            <h4>Follow Us</h4>
            <div className="social-icons">
              <a href="#" className="social-link">
                <Instagram size={20} />
              </a>
              <a href="#" className="social-link">
                <Facebook size={20} />
              </a>
              <a href="#" className="social-link">
                <Twitter size={20} />
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; 2025 Mohin Khan. All rights reserved.</p>
          <div className="footer-bottom-links">
            <button>Privacy Policy</button>
            <span>•</span>
            <button>Terms of Service</button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
