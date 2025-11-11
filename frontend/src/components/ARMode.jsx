import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Sparkles, Zap, AlertCircle } from 'lucide-react';
import '../styles/ARMode.css';

const ARMode = ({ onBack }) => {
  const [germsEliminated, setGermsEliminated] = useState(0);
  const [coverage, setCoverage] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const germZones = [
    { x: 30, y: 40, size: 20, eliminated: false, name: 'Palm Center' },
    { x: 60, y: 35, size: 15, eliminated: false, name: 'Between Fingers' },
    { x: 45, y: 60, size: 18, eliminated: false, name: 'Thumb Area' },
    { x: 70, y: 55, size: 12, eliminated: false, name: 'Fingertips' },
    { x: 40, y: 75, size: 16, eliminated: false, name: 'Wrist' }
  ];

  const [zones, setZones] = useState(germZones);
  const [sessionTime, setSessionTime] = useState(0);

  const startAR = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsActive(true);
        setSessionTime(0);
        setGermsEliminated(0);
        setCoverage(0);
        setZones(germZones.map(z => ({ ...z, eliminated: false })));
      }
    } catch (err) {
      console.log('Camera access denied:', err);
      alert('Camera access denied. Please allow camera permission to use AR mode.');
    }
  };

  // Session timer
  useEffect(() => {
    let timer;
    if (isActive) {
      timer = setInterval(() => {
        setSessionTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isActive]);

  // Germ elimination logic - more realistic
  useEffect(() => {
    if (isActive) {
      const interval = setInterval(() => {
        setZones(prevZones => {
          const activeZones = prevZones.filter(z => !z.eliminated);
          if (activeZones.length > 0 && Math.random() > 0.5) {
            const randomIndex = Math.floor(Math.random() * activeZones.length);
            const newZones = [...prevZones];
            const targetZone = activeZones[randomIndex];
            const zoneIndex = newZones.findIndex(z => z.name === targetZone.name);

            if (zoneIndex !== -1 && !newZones[zoneIndex].eliminated) {
              newZones[zoneIndex].eliminated = true;
              setGermsEliminated(prev => prev + 1);
              // More gradual coverage increase
              setCoverage(prev => Math.min(100, prev + 16.67)); // 6 zones = ~16.67% each
            }
            return newZones;
          }
          return prevZones;
        });
      }, 1200);

      return () => clearInterval(interval);
    }
  }, [isActive]);

  const stopAR = () => {
    setIsActive(false);
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
    }
  };

  return (
    <motion.div
      className="ar-mode"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="ar-header">
        <button className="back-btn" onClick={onBack}>
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="ar-title">AR Germ Vision</h2>
        <div className="ar-badge">
          <Sparkles className="w-4 h-4" />
          <span>Live</span>
        </div>
      </div>

      <div className="ar-content">
        {/* AR Camera View */}
        <div className="ar-camera">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="ar-feed"
          />
          <canvas ref={canvasRef} className="ar-canvas" />

          {/* AR Overlays */}
          {isActive && (
            <div className="ar-overlays">
              {zones.map((zone, index) => (
                <motion.div
                  key={index}
                  className={`germ-zone ${zone.eliminated ? 'eliminated' : 'active'}`}
                  style={{
                    left: `${zone.x}%`,
                    top: `${zone.y}%`,
                    width: `${zone.size}%`,
                    height: `${zone.size}%`
                  }}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{
                    scale: zone.eliminated ? 0 : 1,
                    opacity: zone.eliminated ? 0 : 1
                  }}
                  transition={{ duration: 0.5 }}
                >
                  {!zone.eliminated && (
                    <>
                      <div className="germ-pulse"></div>
                      <div className="germ-label">{zone.name}</div>
                    </>
                  )}
                </motion.div>
              ))}

              {/* Elimination Effects */}
              {zones.filter(z => z.eliminated).map((zone, index) => (
                <motion.div
                  key={`effect-${index}`}
                  className="elimination-effect"
                  style={{
                    left: `${zone.x}%`,
                    top: `${zone.y}%`
                  }}
                  initial={{ scale: 0, opacity: 1 }}
                  animate={{ scale: 2, opacity: 0 }}
                  transition={{ duration: 0.8 }}
                >
                  ✨
                </motion.div>
              ))}
            </div>
          )}

          {/* Instructions */}
          {!isActive && (
            <div className="ar-instructions">
              <AlertCircle className="w-12 h-12 text-blue-500 mb-4" />
              <h3>Point camera at your hands</h3>
              <p>Watch germs glow red and eliminate them by proper washing</p>
            </div>
          )}
        </div>

        {/* Stats Panel */}
        <div className="ar-stats">
          <div className="stat-item">
            <div className="stat-icon germs">
              <Zap className="w-6 h-6" />
            </div>
            <div className="stat-details">
              <div className="stat-value">{germsEliminated}</div>
              <div className="stat-label">Germs Eliminated</div>
            </div>
          </div>

          <div className="stat-item">
            <div className="stat-icon coverage">
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="stat-details">
              <div className="stat-value">{Math.round(coverage)}%</div>
              <div className="stat-label">Coverage</div>
            </div>
          </div>

          <div className="stat-item">
            <div className="stat-icon coverage">
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="stat-details">
              <div className="stat-value">{sessionTime}s</div>
              <div className="stat-label">Session Time</div>
            </div>
          </div>

          <div className="coverage-bar">
            <div className="coverage-label">Hand Coverage Progress</div>
            <div className="coverage-track">
              <motion.div
                className="coverage-fill"
                initial={{ width: 0 }}
                animate={{ width: `${coverage}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        </div>

        {/* AR Tips */}
        <div className="ar-tips">
          <h4>AR Tips:</h4>
          <ul>
            <li>🔴 Red glow = Germs present</li>
            <li>🟢 Green glow = Clean area</li>
            <li>✨ Particles = Germs eliminated</li>
            <li>💯 100% coverage = Perfect wash!</li>
          </ul>
        </div>

        {/* Controls */}
        <div className="ar-controls">
          {!isActive ? (
            <motion.button
              className="btn-start-ar"
              onClick={startAR}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Sparkles className="w-5 h-5" />
              Start AR Vision
            </motion.button>
          ) : (
            <button className="btn-stop-ar" onClick={stopAR}>
              Stop AR
            </button>
          )}
        </div>

        {/* Success Message */}
        {coverage === 100 && (
          <motion.div
            className="ar-success"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className="success-icon">🎉</div>
            <h3>Perfect Wash!</h3>
            <p>You eliminated all germs with 100% coverage!</p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default ARMode;
