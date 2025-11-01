import React, { useState } from "react";
import "./App.css";

function App() {
  const [text, setText] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const handleGenerate = async () => {
    if (!text.trim()) {
      alert("Please enter some text first!");
      return;
    }

    setLoading(true);
    setVideoUrl("");

    try {
      const response = await fetch("http://localhost:5000/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Response data:", data); // Debug log

      if (data.success && data.output) {
        // Handle different path formats
        let filename;
        if (data.output.includes("output_videos/")) {
          filename = data.output.split("output_videos/")[1];
        } else if (data.output.includes("output_videos\\")) {
          filename = data.output.split("output_videos\\")[1];
        } else {
          // If no output_videos folder in path, use the whole filename
          filename = data.output.split(/[/\\]/).pop();
        }
        
        const videoPath = `http://localhost:5000/output_videos/${filename}`;
        console.log("Video URL:", videoPath); // Debug log
        setVideoUrl(videoPath);
      } else if (data.error) {
        alert(`Error: ${data.error}`);
      } else {
        alert("Video generation failed: No output received");
      }
    } catch (error) {
      console.error("Error:", error);
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        alert("Connection failed. Make sure your backend server is running on port 5000.");
      } else {
        alert(`Failed to generate video: ${error.message}`);
      }
    }

    setLoading(false);
  };

  // Generate floating particles for background
  const generateParticles = () => {
    return Array.from({ length: 15 }, (_, i) => (
      <div
        key={i}
        className={`floating-particle floating-particle-${i + 1}`}
        style={{
          left: `${Math.random() * 100}%`,
          animationDelay: `${Math.random() * 10}s`,
          animationDuration: `${15 + Math.random() * 10}s`
        }}
      />
    ));
  };

  return (
    <div className={`app-container ${darkMode ? "dark bg-gray-900 text-white" : "bg-white text-gray-900"}`}>
      
      {/* Animated Background */}
      <div className="background-animation">
        {/* Gradient Orbs */}
        <div className="gradient-orb orb-1"></div>
        <div className="gradient-orb orb-2"></div>
        <div className="gradient-orb orb-3"></div>
        <div className="gradient-orb orb-4"></div>
        <div className="gradient-orb orb-5"></div>
        
        {/* Floating Particles */}
        <div className="particles-container">
          {generateParticles()}
        </div>

        {/* Animated Lines */}
        <div className="animated-lines">
          <div className="line line-1"></div>
          <div className="line line-2"></div>
          <div className="line line-3"></div>
        </div>

        {/* Animated Wave Background */}
        <div className="wave-background">
          <svg
            className="wave-svg"
            viewBox="0 0 1440 320"
            preserveAspectRatio="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="waveGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#6366f1" stopOpacity="0.8" />
                <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#ec4899" stopOpacity="0.8" />
              </linearGradient>
            </defs>
            <path
              fill="url(#waveGradient)"
              d="M0,160L80,170.7C160,181,320,203,480,192C640,181,800,139,960,128C1120,117,1280,139,1360,149.3L1440,160L1440,0L0,0Z"
            >
              <animate
                attributeName="d"
                dur="8s"
                repeatCount="indefinite"
                values="
                  M0,160L80,170.7C160,181,320,203,480,192C640,181,800,139,960,128C1120,117,1280,139,1360,149.3L1440,160L1440,0L0,0Z;
                  M0,120L80,130.7C160,141,320,163,480,152C640,141,800,99,960,88C1120,77,1280,99,1360,109.3L1440,120L1440,0L0,0Z;
                  M0,180L80,190.7C160,201,320,223,480,212C640,201,800,159,960,148C1120,137,1280,159,1360,169.3L1440,180L1440,0L0,0Z;
                  M0,160L80,170.7C160,181,320,203,480,192C640,181,800,139,960,128C1120,117,1280,139,1360,149.3L1440,160L1440,0L0,0Z"
              />
            </path>
          </svg>
        </div>

        {/* Grid Pattern */}
        <div className="grid-pattern"></div>
      </div>

      {/* Main content */}
      <div className="main-content">
        <div className="content-wrapper">
          <div className="header-section">
            <h1 className="main-title">
              <span className="title-gradient">AI Video Generator</span>
            </h1>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="theme-toggle"
            >
              {darkMode ? "🌞 Light Mode" : "🌙 Dark Mode"}
            </button>
          </div>

          <div className="input-section">
            <textarea
              className="story-input"
              placeholder="Enter your story here... ✨"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={6}
            />

            <button
              onClick={handleGenerate}
              disabled={loading}
              className={`generate-button ${loading ? "loading" : ""}`}
            >
              {loading ? (
                <div className="loading-content">
                  <div className="spinner"></div>
                  <span>Generating Magic...</span>
                </div>
              ) : (
                <span className="button-text">
                  🎬 Generate Video
                </span>
              )}
            </button>
          </div>

          {videoUrl && (
            <div className="video-section">
              <h3 className="video-title">✨ Your Generated Video:</h3>
              <div className="video-container">
                <video
                  className="generated-video"
                  src={videoUrl}
                  controls
                  width="640"
                />
                <a
                  href={videoUrl}
                  download
                  className="download-button"
                >
                  📥 Download Video
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;