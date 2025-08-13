// LandingPage.tsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import ParticlesBackground from "../../components/common/ParticlesBackground";
import { motion } from "framer-motion";
import "./LandingPage.css";

// Import champion images
import arnoldImg from "./images/arnold.jpg";
import ronnieImg from "./images/ronnie.jpg";
import dorianImg from "./images/dorian.jpg";
import jayImg from "./images/jay.jpg";

// Import gym interior image
import gymInteriorImg from "./images/gym-interior.jpg";

// Import placeholder user
import userPlaceholder from "./images/placeholder-user.png";

const champions = [
  { name: "Arnold Schwarzenegger", img: arnoldImg, title: "Head Trainer" },
  { name: "Ronnie Coleman", img: ronnieImg, title: "Strength Coach" },
  { name: "Dorian Yates", img: dorianImg, title: "Mass Building Expert" },
  { name: "Jay Cutler", img: jayImg, title: "Posing Mentor" },
];

const reviews = [
  { name: "Shivani R.", text: "Joining My FIT Journey changed my life. The trainers are world-class!", img: userPlaceholder, rating: 5 },
  { name: "Amit P.", text: "Love the positive vibes and advanced equipment.", img: userPlaceholder, rating: 5 },
  { name: "Deepak K.", text: "I gained confidence and improved my health. Highly recommend!", img: userPlaceholder, rating: 4 }
];

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [reviewIdx, setReviewIdx] = useState(0);

  const nextReview = () => setReviewIdx((s) => (s + 1) % reviews.length);
  const prevReview = () => setReviewIdx((s) => (s - 1 + reviews.length) % reviews.length);

  return (
    <div className="landing-page">
      {/* Particles background */}
      <div className="particles-wrapper" aria-hidden>
        <ParticlesBackground />
      </div>

      <main className="landing-content">
        {/* HERO */}
        <motion.section
          className="hero-section"
          initial={{ opacity: 0, y: -24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9 }}
        >
          <h1 className="landing-title glitch">MY FIT JOURNEY</h1>
          <p className="landing-subtitle">
            Manage members, trainers, and plans <b>seamlessly</b>.<br />
            <span className="hero-highlight">Unleash your potential today.</span>
          </p>
          <motion.button
            className="hero-btn"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate("/login")}
          >
            Start My Journey
          </motion.button>
        </motion.section>

        {/* CHAMPIONS */}
        <section className="trainers-section">
          <h2 className="section-title">Meet Our Trainers</h2>
          <div className="trainers-grid">
            {champions.map((c, i) => (
              <motion.div
                className="trainer-card"
                key={i}
                whileHover={{ translateY: -8, scale: 1.02 }}
                transition={{ type: "spring", stiffness: 200 }}
              >
                <img src={c.img} alt={c.name} onError={(e) => (e.currentTarget.style.opacity = "0.25")} />
                <h3>{c.name}</h3>
                <p className="trainer-title">{c.title}</p>
                <div className="tag">Mr. OLYMPIA</div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ABOUT */}
        <section className="about-section">
          <h2 className="section-title">About Us</h2>
          <div className="about-content">
            <div className="about-text">
              <p>
                At <strong>My FIT JOURNEY</strong>, fitness is more than muscles—it's community, confidence,
                and consistency. We combine cutting-edge equipment with legendary coaching to help you level up.
              </p>
            </div>
            <div className="about-media">
              <img src={gymInteriorImg} alt="Gym Interior" className="rotating-img" />
            </div>
          </div>
        </section>

        {/* REVIEWS */}
        <section className="reviews-section">
          <h2 className="section-title">What Our Members Say</h2>
          <div className="review-carousel">
            <button className="carousel-btn" onClick={prevReview}>❮</button>

            <motion.div
              key={reviewIdx}
              className="review-card glass-panel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <img src={reviews[reviewIdx].img} alt={reviews[reviewIdx].name} className="review-photo" />
              <div className="review-stars">
                {Array.from({ length: reviews[reviewIdx].rating }).map((_, i) => <span key={i}>★</span>)}
              </div>
              <p className="review-text">"{reviews[reviewIdx].text}"</p>
              <div className="review-name">— {reviews[reviewIdx].name}</div>
            </motion.div>

            <button className="carousel-btn" onClick={nextReview}>❯</button>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="landing-footer">
        <div>
          &copy; {new Date().getFullYear()} My FIT JOURNEY &nbsp;|&nbsp; <a href="/login">Login</a>
        </div>
        <div className="social-icons">
          <a href="#" aria-label="Instagram">🌟</a>
          <a href="#" aria-label="Facebook">📘</a>
          <a href="#" aria-label="Twitter">🐦</a>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
