import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Camera, CheckCircle, XCircle, ArrowLeft, Zap, Target,
  Play, Pause, RotateCcw, Volume2, VolumeX
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import HandDetectionService from '../services/HandDetectionService';
import '../styles/WashingSession.css';

function WashingSession({ onBack }) {
  const { user, saveSession } = useAuth();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionPaused, setSessionPaused] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [stepsCompleted, setStepsCompleted] = useState([]);
  const [techniqueScore, setTechniqueScore] = useState(0);
  const [confidence, setConfidence] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [detectionMessage, setDetectionMessage] = useState('Getting ready...');
  const [handDetected, setHandDetected] = useState(false);
  const [sessionEnded, setSessionEnded] = useState(false);
  const [finalStats, setFinalStats] = useState(null);

  const washingSteps = [
    { id: 1, name: 'Palms', icon: '🤲', key: 'palms', duration: 3 },
    { id: 2, name: 'Between Fingers', icon: '🖐️', key: 'between-fingers', duration: 3 },
    { id: 3, name: 'Back of Hands', icon: '✋', key: 'back-of-hands', duration: 3 },
    { id: 4, name: 'Thumbs', icon: '👍', key: 'thumbs', duration: 3 },
    { id: 5, name: 'Fingertips', icon: '☝️', key: 'fingertips', duration: 3 },
    { id: 6, name: 'Wrists', icon: '💪', key: 'wrists', duration: 3 }
  ];

  // Initialize hand detection
  useEffect(() => {
    const initializeDetection = async () => {
      try {
        if (videoRef.current) {
          const result = await HandDetectionService.initialize(videoRef.current, canvasRef.current);
          if (result.success) {
            setDetectionMessage('Hand detection ready. Press START to begin.');
          }
        }
      } catch (error) {
        console.error('Failed to initialize hand detection:', error);
        setDetectionMessage('Camera access denied. Please enable camera permissions.');
      }
    };

    initializeDetection();

    return () => {
      HandDetectionService.dispose();
    };
  }, []);

  // Hand detection results handler
  useEffect(() => {
    const handleDetectionResults = ({ landmarks, handedness, rawResults }) => {
      if (!sessionActive || sessionPaused) return;

      if (landmarks && landmarks.length > 0) {
        setHandDetected(true);
        const conf = HandDetectionService.getConfidenceLevel(rawResults);
        setConfidence(Math.round(conf * 100));

        // Check if current step is being performed
        const stepDetected = HandDetectionService.detectStep(
          landmarks,
          washingSteps[currentStep].key
        );

        if (stepDetected) {
          setDetectionMessage(`✓ ${washingSteps[currentStep].name} detected!`);
          // Auto-advance to next step if detected
          if (!stepsCompleted.includes(currentStep)) {
            completeStep(currentStep);
          }
        } else {
          setDetectionMessage(`Performing: ${washingSteps[currentStep].name}`);
        }

        // Draw hand landmarks
        if (canvasRef.current) {
          const ctx = canvasRef.current.getContext('2d');
          ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
          HandDetectionService.drawLandmarks(canvasRef.current, landmarks);
        }
      } else {
        setHandDetected(false);
        setDetectionMessage('No hands detected. Show your hands to the camera.');
      }
    };

    HandDetectionService.onResults(handleDetectionResults);

    return () => {
      HandDetectionService.onResults(null);
    };
  }, [sessionActive, sessionPaused, currentStep, stepsCompleted]);

  // Timer effect
  useEffect(() => {
    let interval;
    if (sessionActive && !sessionPaused) {
      interval = setInterval(() => {
        setTimeElapsed((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [sessionActive, sessionPaused]);

  const completeStep = (stepIndex) => {
    if (!stepsCompleted.includes(stepIndex)) {
      const newCompleted = [...stepsCompleted, stepIndex];
      setStepsCompleted(newCompleted);

      // Play success sound
      if (soundEnabled) {
        playSound('success');
      }

      // Move to next step
      if (stepIndex < washingSteps.length - 1) {
        setCurrentStep(stepIndex + 1);
      }

      // Update technique score
      const score = (newCompleted.length / washingSteps.length) * 100;
      setTechniqueScore(Math.round(score * (confidence / 100)));
    }
  };

  const playSound = (type) => {
    // Create simple beep sound
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    if (type === 'success') {
      oscillator.frequency.value = 800;
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
    } else if (type === 'complete') {
      oscillator.frequency.value = 1000;
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.2);
    }
  };

  const startSession = async () => {
    try {
      setSessionActive(true);
      setSessionPaused(false);
      setTimeElapsed(0);
      setStepsCompleted([]);
      setCurrentStep(0);
      setTechniqueScore(0);
      setDetectionMessage('Session started. Show your hands to the camera.');

      const result = await HandDetectionService.start();
      if (!result.success) {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('Error starting session:', error);
      setSessionActive(false);
      setDetectionMessage('Failed to start session. Check camera permissions.');
    }
  };

  const pauseSession = () => {
    setSessionPaused(!sessionPaused);
  };

  const endSession = async () => {
    await HandDetectionService.stop();
    setSessionActive(false);
    setSessionPaused(false);

    // Calculate final stats
    const germsKilled = HandDetectionService.calculateGermsKilled(techniqueScore, timeElapsed);
    const pointsEarned = HandDetectionService.calculatePointsEarned(techniqueScore);

    const stats = {
      duration: timeElapsed,
      stepsCompleted: stepsCompleted,
      techniqueScore,
      germsKilled,
      pointsEarned,
      avgConfidence: confidence / 100,
      movementQuality: stepsCompleted.length / washingSteps.length,
      coveragePercent: (stepsCompleted.length / washingSteps.length) * 100,
    };

    setFinalStats(stats);
    setSessionEnded(true);

    // Save to database
    try {
      await saveSession(stats);
      playSound('complete');
    } catch (error) {
      console.error('Error saving session:', error);
    }
  };

  const resetSession = () => {
    setSessionEnded(false);
    setFinalStats(null);
    setSessionActive(false);
    setSessionPaused(false);
    setTimeElapsed(0);
    setStepsCompleted([]);
    setCurrentStep(0);
    setTechniqueScore(0);
    setDetectionMessage('Ready to start. Press START.');
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (sessionEnded && finalStats) {
    return (
      <motion.div
        className="session-view session-results"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <div className="results-container">
          <motion.div
            className="results-header"
            initial={{ y: -20 }}
            animate={{ y: 0 }}
          >
            <h1>Excellent Hygiene!</h1>
            <p>Your washing session results</p>
          </motion.div>

          <div className="results-grid">
            <motion.div className="result-card" initial={{ scale: 0.8 }} animate={{ scale: 1 }}>
              <div className="result-icon technique">
                <Target className="w-8 h-8" />
              </div>
              <div className="result-value">{finalStats.techniqueScore}%</div>
              <div className="result-label">Technique Score</div>
            </motion.div>

            <motion.div className="result-card" initial={{ scale: 0.8 }} animate={{ scale: 1 }} transition={{ delay: 0.1 }}>
              <div className="result-icon germs">
                <Zap className="w-8 h-8" />
              </div>
              <div className="result-value">{(finalStats.germsKilled / 1000).toFixed(0)}K</div>
              <div className="result-label">Germs Killed</div>
            </motion.div>

            <motion.div className="result-card" initial={{ scale: 0.8 }} animate={{ scale: 1 }} transition={{ delay: 0.2 }}>
              <div className="result-icon points">
                <CheckCircle className="w-8 h-8" />
              </div>
              <div className="result-value">+{finalStats.pointsEarned}</div>
              <div className="result-label">Points Earned</div>
            </motion.div>

            <motion.div className="result-card" initial={{ scale: 0.8 }} animate={{ scale: 1 }} transition={{ delay: 0.3 }}>
              <div className="result-icon steps">
                <Camera className="w-8 h-8" />
              </div>
              <div className="result-value">{finalStats.stepsCompleted.length}/6</div>
              <div className="result-label">Steps Completed</div>
            </motion.div>
          </div>

          <div className="results-actions">
            <motion.button
              className="btn-primary"
              onClick={resetSession}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <RotateCcw className="w-5 h-5" />
              Try Again
            </motion.button>
            <motion.button
              className="btn-secondary"
              onClick={onBack}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Home
            </motion.button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="session-view"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="session-container">
        {/* Header */}
        <div className="session-header">
          <motion.button
            className="back-btn"
            onClick={onBack}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            disabled={sessionActive}
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </motion.button>
          <h1 className="session-title">Washing Session</h1>
          <div className="header-spacer"></div>
        </div>

        {/* Video Feed */}
        <div className="video-container">
          <video
            ref={videoRef}
            className="video-feed"
            autoPlay
            playsInline
            muted
          />
          <canvas
            ref={canvasRef}
            className="hand-canvas"
            width={1280}
            height={720}
          />
          <div className={`hand-indicator ${handDetected ? 'detected' : 'not-detected'}`}>
            {handDetected ? (
              <>
                <span className="indicator-dot"></span>
                Hands Detected
              </>
            ) : (
              <>
                <span className="indicator-dot"></span>
                Show Your Hands
              </>
            )}
          </div>
        </div>

        {/* Control Panel */}
        <div className="control-panel">
          <div className="stats-row">
            <div className="stat">
              <span className="stat-label">Time</span>
              <span className="stat-value">{formatTime(timeElapsed)}</span>
            </div>
            <div className="stat">
              <span className="stat-label">Confidence</span>
              <span className="stat-value">{confidence}%</span>
            </div>
            <div className="stat">
              <span className="stat-label">Score</span>
              <span className="stat-value">{techniqueScore}%</span>
            </div>
            <button
              className="sound-toggle"
              onClick={() => setSoundEnabled(!soundEnabled)}
              title={soundEnabled ? 'Mute' : 'Unmute'}
            >
              {soundEnabled ? (
                <Volume2 className="w-5 h-5" />
              ) : (
                <VolumeX className="w-5 h-5" />
              )}
            </button>
          </div>

          <div className="message-box">{detectionMessage}</div>

          {/* Control Buttons */}
          <div className="button-group">
            {!sessionActive ? (
              <motion.button
                className="btn-primary"
                onClick={startSession}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Play className="w-5 h-5" />
                START SESSION
              </motion.button>
            ) : (
              <>
                <motion.button
                  className={`btn-secondary ${sessionPaused ? 'paused' : ''}`}
                  onClick={pauseSession}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {sessionPaused ? (
                    <>
                      <Play className="w-5 h-5" />
                      RESUME
                    </>
                  ) : (
                    <>
                      <Pause className="w-5 h-5" />
                      PAUSE
                    </>
                  )}
                </motion.button>
                <motion.button
                  className="btn-danger"
                  onClick={endSession}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <CheckCircle className="w-5 h-5" />
                  FINISH
                </motion.button>
              </>
            )}
          </div>
        </div>

        {/* Steps Progress */}
        <div className="steps-container">
          <h3 className="steps-title">Washing Steps</h3>
          <div className="steps-grid">
            {washingSteps.map((step, index) => (
              <motion.div
                key={step.id}
                className={`step-card ${
                  stepsCompleted.includes(index)
                    ? 'completed'
                    : index === currentStep && sessionActive
                      ? 'current'
                      : ''
                }`}
                whileHover={{ scale: 1.05 }}
              >
                <div className="step-number">{step.id}</div>
                <div className="step-icon">{step.icon}</div>
                <div className="step-name">{step.name}</div>
                {stepsCompleted.includes(index) && (
                  <CheckCircle className="step-check w-5 h-5" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default WashingSession;
