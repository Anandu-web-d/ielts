import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle, CircleAlert, Mic, RefreshCw, Send, Square, Volume2 } from 'lucide-react';
import './AudioRecorder.css';

const FILLER_WORDS = ['um', 'uh', 'er', 'hmm', 'like', 'basically', 'right', 'okay'];
const IDEAL_WPM_MIN = 110;
const IDEAL_WPM_MAX = 160;

export default function AudioRecorder({ onRecordingComplete, maxDuration = 120 }) {
  const [phase, setPhase] = useState('idle'); // idle | recording | done
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [volume, setVolume] = useState(0);         // 0–100
  const [fillerAlert, setFillerAlert] = useState(null);
  const [permissionError, setPermissionError] = useState(false);
  const [tips, setTips] = useState([]);

  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const intervalRef = useRef(null);
  const animFrameRef = useRef(null);
  const analyserRef = useRef(null);
  const canvasRef = useRef(null);
  const dataArrayRef = useRef(null);
  const fillerTimeoutRef = useRef(null);
  const recognitionRef = useRef(null);
  const transcriptBufferRef = useRef('');

  // Speaking tips to show during recording
  const SPEAKING_TIPS = [
    '💡 Speak clearly at a natural, confident pace.',
    '🎯 Address all parts of the cue card.',
    '📚 Use a range of vocabulary — avoid repeating the same words.',
    '🔗 Link your ideas with connectives: "however", "moreover", "in contrast".',
    '⏱ Aim for 1:30–2:00 minutes for Part 2.',
    '🎤 Avoid long pauses — use fillers like "well…" or "let me think…" briefly.',
    '🌍 Use real examples and personal experience.',
    '✅ Round off with a clear conclusion.',
  ];

  useEffect(() => {
    const shuffled = [...SPEAKING_TIPS].sort(() => 0.5 - Math.random()).slice(0, 3);
    setTips(shuffled);
  }, []);

  // Canvas waveform drawing
  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const analyser = analyserRef.current;
    if (!canvas || !analyser) return;

    const ctx = canvas.getContext('2d');
    const WIDTH = canvas.width;
    const HEIGHT = canvas.height;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = dataArrayRef.current || new Uint8Array(bufferLength);
    dataArrayRef.current = dataArray;

    analyser.getByteTimeDomainData(dataArray);

    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    // Gradient stroke
    const gradient = ctx.createLinearGradient(0, 0, WIDTH, 0);
    gradient.addColorStop(0, '#ea580c');
    gradient.addColorStop(0.5, '#f97316');
    gradient.addColorStop(1, '#ea580c');

    ctx.lineWidth = 2.5;
    ctx.strokeStyle = gradient;
    ctx.beginPath();

    const sliceWidth = WIDTH / bufferLength;
    let x = 0;

    for (let i = 0; i < bufferLength; i++) {
      const v = dataArray[i] / 128.0;
      const y = (v * HEIGHT) / 2;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      x += sliceWidth;
    }
    ctx.lineTo(WIDTH, HEIGHT / 2);
    ctx.stroke();

    // Volume meter
    analyser.getByteFrequencyData(dataArray);
    const avgVolume = dataArray.reduce((sum, val) => sum + val, 0) / dataArray.length;
    setVolume(Math.min(100, Math.round((avgVolume / 128) * 100)));

    animFrameRef.current = requestAnimationFrame(drawCanvas);
  }, []);

  // Web Speech API for live filler detection
  const startSpeechRecognition = useCallback(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) return;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const text = event.results[i][0].transcript.toLowerCase();
        if (event.results[i].isFinal) {
          transcriptBufferRef.current += text + ' ';
        } else {
          interimTranscript = text;
        }
      }
      // Detect filler words in recent speech
      const recent = (interimTranscript + transcriptBufferRef.current.slice(-100)).toLowerCase();
      const detected = FILLER_WORDS.find((f) => {
        const re = new RegExp(`\\b${f}\\b`);
        return re.test(recent);
      });
      if (detected) {
        setFillerAlert(`Filler detected: "${detected}"`);
        clearTimeout(fillerTimeoutRef.current);
        fillerTimeoutRef.current = setTimeout(() => setFillerAlert(null), 2500);
      }
    };

    recognition.onerror = () => {};
    recognition.start();
    recognitionRef.current = recognition;
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current?.state !== 'inactive') mediaRecorderRef.current?.stop();
    if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    clearInterval(intervalRef.current);
    cancelAnimationFrame(animFrameRef.current);
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch (_) {}
    }
    setVolume(0);
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, sampleRate: 44100 } });
      streamRef.current = stream;

      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioContext();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      analyserRef.current = analyser;
      dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm';
      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        setPhase('done');
        cancelAnimationFrame(animFrameRef.current);
        // Clear canvas to flat line
        const canvas = canvasRef.current;
        if (canvas) {
          const c = canvas.getContext('2d');
          c.clearRect(0, 0, canvas.width, canvas.height);
          c.strokeStyle = 'var(--bg-border)';
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(0, canvas.height / 2);
          c.lineTo(canvas.width, canvas.height / 2);
          c.stroke();
        }
      };

      mediaRecorder.start(100);
      setPhase('recording');
      setElapsed(0);
      setAudioBlob(null);
      setAudioUrl(null);
      transcriptBufferRef.current = '';
      drawCanvas();
      startSpeechRecognition();

      intervalRef.current = setInterval(() => {
        setElapsed((v) => {
          if (v >= maxDuration - 1) { stopRecording(); return v; }
          return v + 1;
        });
      }, 1000);
    } catch {
      setPermissionError(true);
    }
  };

  const handleSubmit = () => { if (audioBlob) onRecordingComplete(audioBlob, elapsed); };

  const reset = () => {
    setAudioBlob(null);
    setAudioUrl(null);
    setElapsed(0);
    setPhase('idle');
    setVolume(0);
    setFillerAlert(null);
    transcriptBufferRef.current = '';
  };

  useEffect(() => () => { stopRecording(); }, [stopRecording]);

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const pct = Math.min((elapsed / maxDuration) * 100, 100);
  const circumference = 2 * Math.PI * 54;

  if (permissionError) {
    return (
      <div className="recorder-error">
        <CircleAlert />
        <div>
          <strong>Microphone blocked</strong>
          <p>Allow microphone access in your browser settings, then reload the page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="audio-recorder-v2">
      {/* ── Filler alert toast ──────────────────────────────── */}
      {fillerAlert && (
        <div className="filler-toast" role="alert">
          <AlertCircle size={14} />
          {fillerAlert}
        </div>
      )}

      {/* ── Canvas waveform ────────────────────────────────── */}
      <div className="recorder-canvas-wrap">
        <canvas
          ref={canvasRef}
          className="recorder-canvas"
          width={600}
          height={100}
          aria-hidden="true"
        />
        {phase === 'idle' && (
          <div className="canvas-idle-msg">
            <Mic size={22} />
            <span>Press the button below to start recording</span>
          </div>
        )}
      </div>

      {/* ── Ring timer + volume ────────────────────────────── */}
      <div className="recorder-ring-row">
        {/* SVG countdown ring */}
        <div className="recorder-ring-wrap">
          <svg className="recorder-ring-svg" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="54" fill="none" stroke="var(--bg-border)" strokeWidth="8" />
            <circle
              cx="60" cy="60" r="54"
              fill="none"
              stroke={elapsed > maxDuration * 0.8 ? '#dc2626' : '#ea580c'}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - pct / 100)}
              transform="rotate(-90 60 60)"
              style={{ transition: 'stroke-dashoffset 0.5s linear, stroke 0.3s' }}
            />
            <text x="60" y="57" textAnchor="middle" fill="currentColor" fontSize="18" fontWeight="800" className="ring-time-text">
              {formatTime(elapsed)}
            </text>
            <text x="60" y="74" textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontWeight="600">
              / {formatTime(maxDuration)}
            </text>
          </svg>
          {phase === 'recording' && <span className="rec-dot-v2" aria-hidden="true" />}
        </div>

        {/* Volume meter */}
        <div className="recorder-volume-col">
          <Volume2 size={14} className="vol-icon" />
          <div className="volume-bar-track">
            <div
              className="volume-bar-fill"
              style={{
                height: `${volume}%`,
                background: volume > 80 ? '#dc2626' : volume > 50 ? '#f59e0b' : '#ea580c',
              }}
            />
          </div>
          <span className="vol-label">{volume > 0 ? 'Live' : 'Off'}</span>
        </div>

        {/* Status / quality indicator */}
        <div className="recorder-status-col">
          {phase === 'recording' && (
            <>
              <div className={`status-badge ${elapsed > maxDuration * 0.8 ? 'danger' : 'recording'}`}>
                {elapsed > maxDuration * 0.8 ? '⚠ Almost done' : '● Recording…'}
              </div>
              <div className="status-hint">
                {volume < 10 ? '🎤 Speak louder' : volume > 85 ? '📢 Too loud' : '✅ Good volume'}
              </div>
            </>
          )}
          {phase === 'done' && (
            <div className="status-badge done">
              <CheckCircle size={13} /> Ready to submit
            </div>
          )}
          {phase === 'idle' && (
            <div className="status-badge idle">Ready when you are</div>
          )}
        </div>
      </div>

      {/* ── Controls ────────────────────────────────────────── */}
      <div className="recorder-controls-v2">
        {phase === 'idle' && (
          <button id="start-recording-btn" className="rec-btn rec-btn-start" onClick={startRecording} type="button">
            <Mic size={20} />
            Start Recording
          </button>
        )}
        {phase === 'recording' && (
          <button id="stop-recording-btn" className="rec-btn rec-btn-stop" onClick={stopRecording} type="button">
            <Square size={18} />
            Stop Recording
          </button>
        )}
      </div>

      {/* ── Post-recording playback ──────────────────────────── */}
      {phase === 'done' && audioUrl && (
        <div className="recorder-playback">
          <div className="playback-header">
            <CheckCircle size={18} color="var(--emerald)" />
            <span>Recording complete — <strong>{formatTime(elapsed)}</strong></span>
          </div>
          <audio controls src={audioUrl} className="audio-playback-v2" id="speaking-playback-audio" />
          <div className="playback-stats">
            <span>Duration: {formatTime(elapsed)}</span>
            <span>Size: ~{(audioBlob?.size / 1024).toFixed(0)} KB</span>
            <span className={elapsed < 60 ? 'stat-warn' : elapsed > 140 ? 'stat-warn' : 'stat-ok'}>
              {elapsed < 60 ? '⚠ Too short (aim for 90s+)' : elapsed > 140 ? '✓ Excellent length' : '✓ Good length'}
            </span>
          </div>
          <div className="recorder-actions-v2">
            <button className="btn btn-secondary" onClick={reset} type="button" id="re-record-btn">
              <RefreshCw size={16} />
              Re-record
            </button>
            <button id="submit-speaking-btn" className="btn btn-primary" onClick={handleSubmit} type="button">
              <Send size={16} />
              Submit for AI Evaluation
            </button>
          </div>
        </div>
      )}

      {/* ── Speaking tips ────────────────────────────────────── */}
      {tips.length > 0 && phase !== 'done' && (
        <div className="recorder-tips">
          <strong>💬 Speaking tips</strong>
          <ul>
            {tips.map((tip, i) => <li key={i}>{tip}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}
