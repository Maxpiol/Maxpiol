import React, { useState } from 'react';
import axios from 'axios';
import { Upload, Sparkles, Download, Loader } from 'lucide-react';
import { toast } from 'sonner';
import '../styles/AIHairstyle.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AIHairstyle = () => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState(null);
  const [faceAnalysis, setFaceAnalysis] = useState('');

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        toast.error('Please upload a JPEG, PNG, or WEBP image');
        return;
      }
      setSelectedImage(file);
      setPreviewUrl(URL.createObjectURL(file));
      setSuggestions(null);
      setFaceAnalysis('');
    }
  };

  const handleAnalyze = async () => {
    if (!selectedImage) {
      toast.error('Please select an image first');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('file', selectedImage);

    try {
      const response = await axios.post(`${API}/hairstyle-suggest`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setSuggestions(response.data.suggestions);
      setFaceAnalysis(response.data.face_analysis);
      toast.success('Analysis complete!');
    } catch (error) {
      console.error('Error analyzing image:', error);
      toast.error(error.response?.data?.detail || 'Failed to analyze image');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadSuggestion = (suggestion) => {
    // Create a text file with the suggestion
    const text = `${suggestion.style_name}\n\n${suggestion.description}`;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${suggestion.style_name.replace(/\s+/g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="ai-hairstyle" className="ai-section">
      <div className="ai-container">
        <div className="section-header fade-in-up">
          <h2 className="section-title">
            Find Your <span className="gradient-text">Perfect Cut</span>
          </h2>
          <p className="section-subtitle">
            AI-powered hairstyle suggestions tailored to your face shape
          </p>
        </div>

        <div className="ai-content">
          <div className="upload-area glass-card">
            {!previewUrl ? (
              <label htmlFor="image-upload" className="upload-label">
                <div className="upload-icon">
                  <Upload size={48} />
                </div>
                <h3>Upload Your Selfie</h3>
                <p>Drop your image here or click to browse</p>
                <input
                  id="image-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageSelect}
                  style={{ display: 'none' }}
                />
              </label>
            ) : (
              <div className="preview-container">
                <img src={previewUrl} alt="Preview" className="image-preview" />
                <button
                  className="change-image-btn"
                  onClick={() => {
                    setPreviewUrl(null);
                    setSelectedImage(null);
                    setSuggestions(null);
                    setFaceAnalysis('');
                  }}
                >
                  Change Image
                </button>
              </div>
            )}

            {previewUrl && !suggestions && (
              <button
                className="primary-button analyze-btn"
                onClick={handleAnalyze}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader size={18} className="spinning" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    <span>Analyze Face</span>
                  </>
                )}
              </button>
            )}
          </div>

          {loading && (
            <div className="scanning-overlay">
              <div className="scan-line"></div>
              <p>AI analyzing your face shape...</p>
            </div>
          )}

          {suggestions && (
            <div className="suggestions-container fade-in-up">
              <div className="face-analysis glass-card">
                <h4>Face Analysis</h4>
                <p>{faceAnalysis}</p>
              </div>

              <h3 className="suggestions-title">Recommended Styles</h3>
              <div className="suggestions-grid">
                {suggestions.map((suggestion, index) => (
                  <div key={index} className="suggestion-card glass-card">
                    <div className="suggestion-content">
                      <div className="suggestion-header">
                        <Sparkles size={20} className="suggestion-icon" />
                        <h4>{suggestion.style_name}</h4>
                      </div>
                      <p>{suggestion.description}</p>
                    </div>
                    <button
                      className="download-btn"
                      onClick={() => handleDownloadSuggestion(suggestion)}
                    >
                      <Download size={16} />
                      <span>Download</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default AIHairstyle;
