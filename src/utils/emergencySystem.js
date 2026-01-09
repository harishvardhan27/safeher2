import { apiService } from '../services/apiService';

export class EmergencySystem {
  static BUFFER_TIME = 10 * 60 * 1000; // 10 minutes buffer in milliseconds
  static CHECK_INTERVAL = 30 * 1000; // Check every 30 seconds

  constructor() {
    this.monitoringInterval = null;
    this.alarmAudio = null;
    this.isMonitoring = false;
  }

  /**
   * Start monitoring route progress
   */
  startMonitoring(expectedTime, userId, routeInfo, onEmergencyTrigger) {
    if (this.isMonitoring) {
      this.stopMonitoring();
    }

    this.isMonitoring = true;
    this.startTime = Date.now();
    this.expectedTime = expectedTime * 1000; // Convert to milliseconds
    this.userId = userId;
    this.routeInfo = routeInfo;
    this.onEmergencyTrigger = onEmergencyTrigger;

    // Setup alarm audio
    this.setupAlarmAudio();

    // Start monitoring interval
    this.monitoringInterval = setInterval(() => {
      this.checkProgress();
    }, this.CHECK_INTERVAL);

    console.log(`Emergency monitoring started. Expected time: ${expectedTime}s`);
  }

  /**
   * Stop monitoring
   */
  stopMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }

    if (this.alarmAudio) {
      this.alarmAudio.pause();
      this.alarmAudio = null;
    }

    this.isMonitoring = false;
    console.log('Emergency monitoring stopped');
  }

  /**
   * Check if user is overdue and trigger emergency if needed
   */
  checkProgress() {
    if (!this.isMonitoring) return;

    const elapsedTime = Date.now() - this.startTime;
    const overdueTime = elapsedTime - (this.expectedTime + this.BUFFER_TIME);

    if (overdueTime > 0) {
      console.log(`User is overdue by ${Math.round(overdueTime / 1000)}s`);
      this.triggerEmergency();
    }
  }

  /**
   * Trigger emergency alert
   */
  async triggerEmergency() {
    if (!this.isMonitoring) return;

    console.log('EMERGENCY TRIGGERED!');
    
    // Play alarm sound
    this.playAlarm();

    // Get current location
    const location = await this.getCurrentLocation();

    // Send SMS alert
    try {
      await apiService.triggerEmergency(this.userId, location, this.routeInfo);
      console.log('Emergency SMS sent successfully');
    } catch (error) {
      console.error('Failed to send emergency SMS:', error);
    }

    // Notify the app
    if (this.onEmergencyTrigger) {
      this.onEmergencyTrigger({
        location,
        overdueTime: Date.now() - this.startTime - this.expectedTime,
        timestamp: new Date().toISOString()
      });
    }

    // Stop monitoring after emergency is triggered
    this.stopMonitoring();
  }

  /**
   * Setup alarm audio
   */
  setupAlarmAudio() {
    // Create alarm sound using Web Audio API
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      this.alarmAudio = {
        context: audioContext,
        play: () => {
          // Create a simple alarm tone
          const oscillator = audioContext.createOscillator();
          const gainNode = audioContext.createGain();
          
          oscillator.connect(gainNode);
          gainNode.connect(audioContext.destination);
          
          oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(400, audioContext.currentTime + 0.5);
          
          gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1);
          
          oscillator.start(audioContext.currentTime);
          oscillator.stop(audioContext.currentTime + 1);
          
          // Repeat alarm
          setTimeout(() => {
            if (this.isMonitoring) {
              this.alarmAudio.play();
            }
          }, 1000);
        },
        pause: () => {
          // Audio context cleanup handled by oscillator.stop()
        }
      };
    } catch (error) {
      console.error('Failed to setup alarm audio:', error);
      // Fallback to browser alert
      this.alarmAudio = {
        play: () => {
          alert('EMERGENCY ALERT: You may be in danger!');
        },
        pause: () => {}
      };
    }
  }

  /**
   * Play alarm sound
   */
  playAlarm() {
    if (this.alarmAudio) {
      this.alarmAudio.play();
    }
  }

  /**
   * Get current GPS location
   */
  getCurrentLocation() {
    return new Promise((resolve) => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            resolve({
              lat: position.coords.latitude,
              lng: position.coords.longitude,
              accuracy: position.coords.accuracy
            });
          },
          (error) => {
            console.error('Geolocation error:', error);
            resolve({ lat: null, lng: null, error: error.message });
          }
        );
      } else {
        resolve({ lat: null, lng: null, error: 'Geolocation not supported' });
      }
    });
  }

  /**
   * Get monitoring status
   */
  getStatus() {
    if (!this.isMonitoring) {
      return { isMonitoring: false };
    }

    const elapsedTime = Date.now() - this.startTime;
    const remainingTime = Math.max(0, this.expectedTime + this.BUFFER_TIME - elapsedTime);
    
    return {
      isMonitoring: true,
      elapsedTime: Math.round(elapsedTime / 1000),
      expectedTime: Math.round(this.expectedTime / 1000),
      remainingTime: Math.round(remainingTime / 1000),
      isOverdue: remainingTime === 0
    };
  }
}

// Singleton instance
export const emergencySystem = new EmergencySystem();