import React, { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import '../styles/Hero.css';

const Hero = () => {
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const bubble1Ref = useRef(null);
  const bubble2Ref = useRef(null);

  useEffect(() => {
    const handleMouseMove = (e) => {
      setCursorPos({ x: e.clientX, y: e.clientY });

      // Liquid bubble animation
      if (bubble1Ref.current && bubble2Ref.current) {
        const rect1 = bubble1Ref.current.getBoundingClientRect();
        const rect2 = bubble2Ref.current.getBoundingClientRect();

        const centerX1 = rect1.left + rect1.width / 2;
        const centerY1 = rect1.top + rect1.height / 2;
        const centerX2 = rect2.left + rect2.width / 2;
        const centerY2 = rect2.top + rect2.height / 2;

        const deltaX1 = e.clientX - centerX1;
        const deltaY1 = e.clientY - centerY1;
        const deltaX2 = e.clientX - centerX2;
        const deltaY2 = e.clientY - centerY2;

        const distance1 = Math.sqrt(deltaX1 * deltaX1 + deltaY1 * deltaY1);
        const distance2 = Math.sqrt(deltaX2 * deltaX2 + deltaY2 * deltaY2);

        const maxDistance = 300;
        const stretch1 = Math.min(distance1 / maxDistance, 1);
        const stretch2 = Math.min(distance2 / maxDistance, 1);

        const angle1 = Math.atan2(deltaY1, deltaX1);
        const angle2 = Math.atan2(deltaY2, deltaX2);

        bubble1Ref.current.style.transform = `
          translateX(${Math.cos(angle1) * stretch1 * 20}px)
          translateY(${Math.sin(angle1) * stretch1 * 20}px)
          scale(${1 + stretch1 * 0.2}, ${1 - stretch1 * 0.1})
        `;

        bubble2Ref.current.style.transform = `
          translateX(${Math.cos(angle2) * stretch2 * 20}px)
          translateY(${Math.sin(angle2) * stretch2 * 20}px)
          scale(${1 + stretch2 * 0.2}, ${1 - stretch2 * 0.1})
        `;
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const scrollToServices = () => {
    const servicesSection = document.getElementById('services');
    if (servicesSection) {
      servicesSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="hero" className="hero-section">
      <div className="cursor-glow" style={{ left: cursorPos.x, top: cursorPos.y }} />
      
      <div className="hero-content">
        <div className="hero-left">
          <div className="hero-text fade-in-up">
            <h1 className="hero-title">
              <span className="title-line">MOHIN KHAN</span>
              <span className="title-line gradient-text">Elite Hair Architect</span>
              <span className="title-location">Hyderabad</span>
            </h1>
            <p className="hero-subtitle">
              Precision Cuts. Refined Style. Delivered to You.
            </p>
            <button className="primary-button hero-cta" onClick={scrollToServices}>
              <Sparkles size={18} />
              <span>Book Your Style Session</span>
            </button>
          </div>
        </div>

        <div className="hero-right">
          <div className="image-container">
            <img 
              src="https://customer-assets.emergentagant.com/job_mohin-elite-cut/artifacts/svite9bk_WhatsApp%20Image%202026-02-21%20at%201.21.52%20PM.jpeg" 
              alt="Mohin Khan - Professional Hairstylist" 
              className="hero-image"
            />
            <div className="image-glow" />
          </div>

          {/* Liquid bubbles */}
          <div ref={bubble1Ref} className="liquid-bubble bubble-1" />
          <div ref={bubble2Ref} className="liquid-bubble bubble-2" />
        </div>
      </div>

      <div className="scroll-indicator">
        <div className="scroll-line" />
      </div>
    </section>
  );
};

export default Hero;
