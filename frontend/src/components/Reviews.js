import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Star, ChevronLeft, ChevronRight } from 'lucide-react';
import '../styles/Reviews.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Reviews = () => {
  const [reviews, setReviews] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    fetchReviews();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % reviews.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [reviews.length]);

  const fetchReviews = async () => {
    try {
      const response = await axios.get(`${API}/reviews`);
      setReviews(response.data);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  const nextReview = () => {
    setCurrentIndex((prev) => (prev + 1) % reviews.length);
  };

  const prevReview = () => {
    setCurrentIndex((prev) => (prev - 1 + reviews.length) % reviews.length);
  };

  if (reviews.length === 0) return null;

  return (
    <section id="reviews" className="reviews-section">
      <div className="reviews-container">
        <div className="section-header fade-in-up">
          <h2 className="section-title">
            Client <span className="gradient-text">Testimonials</span>
          </h2>
          <p className="section-subtitle">
            What our valued clients say about us
          </p>
        </div>

        <div className="reviews-carousel">
          <button className="carousel-button prev" onClick={prevReview}>
            <ChevronLeft size={24} />
          </button>

          <div className="reviews-track">
            {reviews.map((review, index) => {
              const offset = index - currentIndex;
              const isActive = offset === 0;
              
              return (
                <div
                  key={review.id}
                  className={`review-card glass-card ${isActive ? 'active' : ''}`}
                  style={{
                    transform: `translateX(${offset * 110}%) scale(${isActive ? 1 : 0.85})`,
                    opacity: Math.abs(offset) > 1 ? 0 : 1,
                    zIndex: isActive ? 10 : 1
                  }}
                >
                  <div className="stars">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={20}
                        fill={i < review.rating ? 'currentColor' : 'none'}
                        className="star"
                      />
                    ))}
                  </div>
                  <p className="review-text">"{review.comment}"</p>
                  <div className="review-author">
                    <div className="author-avatar">
                      {review.customer_name.charAt(0)}
                    </div>
                    <h4 className="author-name">{review.customer_name}</h4>
                  </div>
                </div>
              );
            })}
          </div>

          <button className="carousel-button next" onClick={nextReview}>
            <ChevronRight size={24} />
          </button>
        </div>

        <div className="carousel-dots">
          {reviews.map((_, index) => (
            <button
              key={index}
              className={`dot ${index === currentIndex ? 'active' : ''}`}
              onClick={() => setCurrentIndex(index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Reviews;
