// HandDetectionService.js - Real hand detection using MediaPipe
import * as Hands from '@mediapipe/hands';
import * as Camera from '@mediapipe/camera_utils';
import * as Drawing from '@mediapipe/drawing_utils';

class HandDetectionService {
  constructor() {
    this.hands = null;
    this.camera = null;
    this.isRunning = false;
    this.currentResults = null;
    this.callbacks = {
      onResults: null,
      onError: null,
    };
  }

  async initialize(videoElement, canvasElement) {
    return new Promise((resolve, reject) => {
      try {
        this.hands = new Hands.Hands({
          locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1646424915/${file}`;
          },
        });

        this.hands.setOptions({
          maxNumHands: 2,
          modelComplexity: 1,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });

        this.hands.onResults(this._handleResults.bind(this));

        // Initialize camera
        if (videoElement) {
          this.camera = new Camera.Camera(videoElement, {
            onFrame: async () => {
              if (this.hands) {
                await this.hands.send({ image: videoElement });
              }
            },
            width: 1280,
            height: 720,
          });

          resolve({
            success: true,
            message: 'Hand detection initialized',
            hands: this.hands,
            camera: this.camera,
          });
        }
      } catch (error) {
        reject({
          success: false,
          message: 'Failed to initialize hand detection',
          error: error.message,
        });
      }
    });
  }

  async start() {
    try {
      if (this.camera && !this.isRunning) {
        await this.camera.start();
        this.isRunning = true;
        return { success: true, message: 'Hand detection started' };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async stop() {
    try {
      if (this.camera && this.isRunning) {
        await this.camera.stop();
        this.isRunning = false;
        return { success: true, message: 'Hand detection stopped' };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  _handleResults(results) {
    this.currentResults = results;

    if (this.callbacks.onResults) {
      this.callbacks.onResults({
        landmarks: results.multiHandLandmarks || [],
        handedness: results.multiHandedness || [],
        rawResults: results,
      });
    }
  }

  onResults(callback) {
    this.callbacks.onResults = callback;
  }

  onError(callback) {
    this.callbacks.onError = callback;
  }

  // Detect if hands are in washing gesture position
  detectWashingPosition(landmarks) {
    if (!landmarks || landmarks.length === 0) return false;

    // Simple detection: check if hands are together/close
    const hand1 = landmarks[0];
    if (hand1.length < 21) return false;

    // Get palm center (wrist point 0)
    const wrist = hand1[0];

    // Check if hand is in upper half of camera (likely washing position)
    return wrist.y < 0.5;
  }

  // Detect specific washing steps
  detectStep(landmarks, stepType) {
    if (!landmarks || landmarks.length === 0) return false;

    const hand1 = landmarks[0];
    if (hand1.length < 21) return false;

    switch (stepType) {
      case 'palms':
        return this._checkPalmsStep(hand1);
      case 'between-fingers':
        return this._checkBetweenFingersStep(hand1);
      case 'back-of-hands':
        return this._checkBackOfHandsStep(hand1);
      case 'thumbs':
        return this._checkThumbsStep(hand1);
      case 'fingertips':
        return this._checkFingertipsStep(hand1);
      case 'wrists':
        return this._checkWristsStep(hand1);
      default:
        return false;
    }
  }

  _checkPalmsStep(hand) {
    // Check if palm is open and facing forward
    const thumbTip = hand[4];
    const indexTip = hand[8];
    const middleTip = hand[12];
    const ringTip = hand[16];
    const pinkyTip = hand[20];
    const wrist = hand[0];

    // Calculate spread - distance between fingers
    const spread = Math.hypot(
      thumbTip.x - pinkyTip.x,
      thumbTip.y - pinkyTip.y
    );

    // Check if all fingers are extended (higher than wrist + palm height)
    const fingersExtended = [indexTip, middleTip, ringTip, pinkyTip].every(
      (finger) => finger.y < wrist.y + 0.15
    );

    return spread > 0.15 && fingersExtended && hand.every((p) => p.z > -0.1);
  }

  _checkBetweenFingersStep(hand) {
    // Check interlaced finger position
    const indexBase = hand[5];
    const middleBase = hand[9];
    const ringBase = hand[13];
    const pinkyBase = hand[17];
    const thumbTip = hand[4];

    // Fingers should be close together (interlaced position)
    const fingerSpacing = Math.hypot(
      indexBase.x - pinkyBase.x,
      indexBase.y - pinkyBase.y
    );

    return fingerSpacing < 0.12;
  }

  _checkBackOfHandsStep(hand) {
    // Check if hand is rotated (palm facing away)
    const indexTip = hand[8];
    const wrist = hand[0];
    const middle = hand[9];

    // Palm facing away when z-values are negative
    const palmRotated = hand.slice(5, 21).every((p) => p.z < 0.05);

    // Fingers should be at similar depth
    const depthVariance =
      Math.max(...hand.slice(8, 21).map((p) => p.z)) -
      Math.min(...hand.slice(8, 21).map((p) => p.z));

    return palmRotated && depthVariance < 0.1;
  }

  _checkThumbsStep(hand) {
    // Check if thumb is in rubbing position
    const thumbTip = hand[4];
    const thumbBase = hand[2];
    const indexBase = hand[5];

    // Thumb should be opposite to fingers
    const thumbOpposite = thumbTip.x - indexBase.x > 0.05;

    // Thumb relatively close to palm
    const thumbDistance = Math.hypot(
      thumbTip.x - thumbBase.x,
      thumbTip.y - thumbBase.y
    );

    return thumbOpposite && thumbDistance > 0.05;
  }

  _checkFingertipsStep(hand) {
    // Check if fingertips are being washed
    const fingertips = [hand[8], hand[12], hand[16], hand[20]];
    const fingerBases = [hand[6], hand[10], hand[14], hand[18]];

    // Fingertips should be extended
    const extended = fingertips.every((tip, i) =>
      Math.hypot(tip.x - fingerBases[i].x, tip.y - fingerBases[i].y) > 0.05
    );

    // Fingertips at different depth from palm (being washed)
    const depthDiff = fingertips.some((tip) => tip.z > 0.05);

    return extended && depthDiff;
  }

  _checkWristsStep(hand) {
    // Check if wrist area is being rubbed
    const wrist = hand[0];
    const wristBase = hand[0];

    // Wrist should be near the center-bottom of detected area
    return wrist.y > 0.4 && wrist.y < 0.8;
  }

  // Calculate technique score based on hand movements
  calculateTechniqueScore(sessionData) {
    const {
      stepsCompleted = [],
      duration = 0,
      avgConfidence = 0,
      movementQuality = 0,
    } = sessionData;

    const stepScore = (stepsCompleted.length / 6) * 40; // Max 40 points for steps
    const confidenceScore = avgConfidence * 30; // Max 30 points for confidence
    const movementScore = movementQuality * 30; // Max 30 points for movement quality

    const totalScore = Math.round(stepScore + confidenceScore + movementScore);

    return Math.min(totalScore, 100);
  }

  // Calculate germs killed based on score and duration
  calculateGermsKilled(techniqueScore, durationSeconds) {
    // Base calculation: 1 second at 100% score = 10,000 germs
    const baseGerms = 10000;
    const scoreMultiplier = techniqueScore / 100;
    const durationMultiplier = Math.min(durationSeconds / 20, 1); // Max at 20 seconds

    return Math.floor(baseGerms * scoreMultiplier * durationMultiplier * (0.8 + Math.random() * 0.4));
  }

  // Calculate points earned
  calculatePointsEarned(techniqueScore) {
    if (techniqueScore >= 90) return 250;
    if (techniqueScore >= 80) return 200;
    if (techniqueScore >= 70) return 150;
    if (techniqueScore >= 60) return 100;
    if (techniqueScore >= 50) return 50;
    return 25;
  }

  // Draw landmarks on canvas
  drawLandmarks(canvas, landmarks) {
    if (!canvas || !landmarks || landmarks.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;

    landmarks.forEach((hand) => {
      // Draw connections
      this._drawConnections(ctx, hand, canvasWidth, canvasHeight);

      // Draw landmarks
      hand.forEach((landmark) => {
        const x = landmark.x * canvasWidth;
        const y = landmark.y * canvasHeight;

        ctx.beginPath();
        ctx.arc(x, y, 4, 0, 2 * Math.PI);
        ctx.fillStyle = '#00b599';
        ctx.fill();
        ctx.strokeStyle = '#00d4aa';
        ctx.lineWidth = 2;
        ctx.stroke();
      });
    });
  }

  _drawConnections(ctx, hand, canvasWidth, canvasHeight) {
    const connections = [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4], // thumb
      [0, 5],
      [5, 6],
      [6, 7],
      [7, 8], // index
      [0, 9],
      [9, 10],
      [10, 11],
      [11, 12], // middle
      [0, 13],
      [13, 14],
      [14, 15],
      [15, 16], // ring
      [0, 17],
      [17, 18],
      [18, 19],
      [19, 20], // pinky
    ];

    connections.forEach(([start, end]) => {
      const p1 = hand[start];
      const p2 = hand[end];

      if (p1 && p2) {
        const x1 = p1.x * canvasWidth;
        const y1 = p1.y * canvasHeight;
        const x2 = p2.x * canvasWidth;
        const y2 = p2.y * canvasHeight;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = '#00d4aa';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    });
  }

  // Get confidence level
  getConfidenceLevel(results) {
    if (!results || !results.multiHandedness || results.multiHandedness.length === 0) {
      return 0;
    }

    const confidences = results.multiHandedness.map((h) => h.score);
    return (confidences.reduce((a, b) => a + b, 0) / confidences.length) || 0;
  }

  // Cleanup
  dispose() {
    if (this.camera) {
      this.camera.stop();
    }
    if (this.hands) {
      this.hands.close();
    }
    this.isRunning = false;
  }
}

export default new HandDetectionService();
