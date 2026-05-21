import { useEffect, useRef, useState, useCallback } from 'react';
import './AudioRecorder.css';

export default function AudioRecorder({ onRecordingComplete, maxDuration = 120 }) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [bars, setBars] = useState(Array(40).fill(4));
  const [permissionError, setPermissionError] = useState(false);

  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const intervalRef = useRef(null);
  const animFrameRef = useRef(null);
  const analyserRef = useRef(null);

  const drawWaveform = useCallback(() => {
    if (!analyserRef.current) return;
    const data = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(data);
    const step = Math.floor(data.length / 40);
    const newBars = Array.from({ length: 40 }, (_, i) => Math.max(4, (data[i * step] / 255) * 60));
    setBars(newBars);
    animFrameRef.current = requestAnimationFrame(drawWaveform);
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Set up analyser for waveform visualization
      const ctx = new AudioContext();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;

      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAudioBlob(blob);
        setAudioUrl(url);
        setBars(Array(40).fill(4));
        cancelAnimationFrame(animFrameRef.current);
      };

      mediaRecorder.start(100);
      setIsRecording(true);
      setElapsed(0);
      setAudioBlob(null);
      setAudioUrl(null);
      drawWaveform();

      intervalRef.current = setInterval(() => {
        setElapsed((prev) => {
          if (prev >= maxDuration - 1) { stopRecording(); return prev; }
          return prev + 1;
        });
      }, 1000);
    } catch {
      setPermissionError(true);
    }
  };

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current?.state !== 'inactive') mediaRecorderRef.current?.stop();
    if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    clearInterval(intervalRef.current);
    cancelAnimationFrame(animFrameRef.current);
    setIsRecording(false);
  }, []);

  const handleSubmit = () => {
    if (audioBlob) onRecordingComplete(audioBlob, elapsed);
  };

  const reset = () => {
    setAudioBlob(null);
    setAudioUrl(null);
    setElapsed(0);
    setBars(Array(40).fill(4));
  };

  useEffect(() => () => { stopRecording(); }, [stopRecording]);

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  if (permissionError) {
    return (
      <div className="recorder-error">
        <span>⚠️</span>
        <p>Microphone access denied. Please allow microphone access in your browser settings.</p>
      </div>
    );
  }

  return (
    <div className="audio-recorder">
      {/* Waveform */}
      <div className={`waveform ${isRecording ? 'active' : ''}`}>
        {bars.map((height, i) => (
          <div key={i} className="waveform-bar" style={{ height: `${height}px`, animationDelay: `${i * 30}ms` }} />
        ))}
      </div>

      {/* Timer */}
      <div className="recorder-timer">
        <span className={`timer-display ${isRecording ? 'recording' : ''}`}>{formatTime(elapsed)}</span>
        {isRecording && <span className="rec-dot" />}
        {maxDuration && <span className="timer-max">/ {formatTime(maxDuration)}</span>}
      </div>

      {/* Progress */}
      {maxDuration && (
        <div className="progress-bar-track" style={{ width: '100%' }}>
          <div className="progress-bar-fill" style={{ width: `${(elapsed / maxDuration) * 100}%` }} />
        </div>
      )}

      {/* Controls */}
      <div className="recorder-controls">
        {!isRecording && !audioBlob && (
          <button id="start-recording-btn" className="btn btn-primary btn-lg" onClick={startRecording}>
            <span>🎙️</span> Start Recording
          </button>
        )}
        {isRecording && (
          <button id="stop-recording-btn" className="btn btn-danger btn-lg" onClick={stopRecording}>
            <span>⏹️</span> Stop Recording
          </button>
        )}
        {audioBlob && (
          <>
            <audio controls src={audioUrl} className="audio-playback" />
            <div className="recorder-actions">
              <button className="btn btn-secondary" onClick={reset}>🔄 Re-record</button>
              <button id="submit-speaking-btn" className="btn btn-primary" onClick={handleSubmit}>
                📤 Submit for Evaluation
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
