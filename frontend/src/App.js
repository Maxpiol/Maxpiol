import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import './App.css';
import Hero from './components/Hero';
import Services from './components/Services';
import Reviews from './components/Reviews';
import AIHairstyle from './components/AIHairstyle';
import Contact from './components/Contact';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import Header from './components/Header';
import Footer from './components/Footer';

function Home() {
  return (
    <div className="main-container">
      <Header />
      <Hero />
      <Services />
      <AIHairstyle />
      <Reviews />
      <Contact />
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}

function App() {
  return (
    <div className="App">
      <Toaster 
        position="top-right" 
        toastOptions={{
          style: {
            background: 'rgba(13, 13, 13, 0.95)',
            color: '#fff',
            border: '1px solid rgba(0, 245, 255, 0.3)',
            backdropFilter: 'blur(20px)'
          }
        }}
      />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
