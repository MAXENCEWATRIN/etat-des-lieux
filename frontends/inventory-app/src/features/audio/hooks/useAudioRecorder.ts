import { useState, useRef, useCallback, useEffect } from 'react';

export interface UseAudioRecorderReturn {
  isRecording: boolean;
  isPaused: boolean;
  duration: number;
  audioBlob: Blob | null;
  analyserNode: AnalyserNode | null;
  audioLevel: number;
  start: () => Promise<void>;
  stop: () => void;
  pause: () => void;
  resume: () => void;
  reset: () => void;
  error: string | null;
}

function getSupportedMimeType(): string {
  const types = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/mp4;codecs=aac',
  ];
  for (const type of types) {
    if (MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }
  return '';
}

function getFileExtension(mimeType: string): string {
  if (mimeType.includes('webm')) return 'webm';
  if (mimeType.includes('ogg')) return 'ogg';
  if (mimeType.includes('mp4')) return 'mp4';
  return 'webm';
}

export { getFileExtension };

export function useAudioRecorder(): UseAudioRecorderReturn {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [duration, setDuration] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [analyserNode, setAnalyserNode] = useState<AnalyserNode | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const levelTimerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const pausedDurationRef = useRef<number>(0);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const cancelledRef = useRef<boolean>(false);

  const releaseResources = useCallback(() => {
    if (levelTimerRef.current) {
      clearInterval(levelTimerRef.current);
      levelTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    mediaRecorderRef.current = null;
    analyserRef.current = null;
    setAnalyserNode(null);
  }, []);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const start = useCallback(async () => {
    try {
      setError(null);
      cancelledRef.current = false;
      chunksRef.current = [];
      setAudioBlob(null);
      setDuration(0);
      setAudioLevel(0);
      pausedDurationRef.current = 0;

      // Check supported MIME type before requesting microphone
      const mimeType = getSupportedMimeType();
      if (!mimeType) {
        setError("Aucun format d'enregistrement audio supporte par ce navigateur");
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;

      // Verify we have an active audio track
      const audioTracks = stream.getAudioTracks();
      if (audioTracks.length === 0 || !audioTracks[0].enabled) {
        setError("Aucune piste audio active detectee. Verifiez votre microphone.");
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      // Create audio context for visualization and level metering
      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;
      setAnalyserNode(analyser);

      // Monitor real audio level to detect silent microphone
      const levelData = new Uint8Array(analyser.frequencyBinCount);
      levelTimerRef.current = window.setInterval(() => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(levelData);
        const avg = levelData.reduce((sum, v) => sum + v, 0) / levelData.length;
        setAudioLevel(avg);
      }, 200);

      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        releaseResources();
        if (cancelledRef.current) {
          // Cancel was requested — do not produce a blob
          cancelledRef.current = false;
          return;
        }
        const blob = new Blob(chunksRef.current, { type: mimeType });
        setAudioBlob(blob);
      };

      mediaRecorder.onerror = (event) => {
        const errorEvent = event as Event & { error?: DOMException };
        console.error('MediaRecorder error:', errorEvent.error);
        setError(
          `Erreur d'enregistrement: ${errorEvent.error?.message ?? 'Erreur inconnue du MediaRecorder'}`,
        );
        releaseResources();
        setIsRecording(false);
        setIsPaused(false);
      };

      mediaRecorder.start(100);
      setIsRecording(true);
      setIsPaused(false);
      startTimeRef.current = Date.now();

      timerRef.current = window.setInterval(() => {
        const elapsed = Date.now() - startTimeRef.current + pausedDurationRef.current;
        setDuration(Math.floor(elapsed / 1000));
      }, 100);
    } catch (err) {
      console.error('Error starting recording:', err);
      if (err instanceof DOMException && err.name === 'NotAllowedError') {
        setError("Acces au microphone refuse. Autorisez l'acces dans les parametres du navigateur.");
      } else if (err instanceof DOMException && err.name === 'NotFoundError') {
        setError("Aucun microphone detecte. Branchez un microphone et reessayez.");
      } else {
        setError(
          err instanceof Error
            ? err.message
            : "Impossible d'acceder au microphone",
        );
      }
    }
  }, [releaseResources]);

  const stop = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      clearTimer();
      if (levelTimerRef.current) {
        clearInterval(levelTimerRef.current);
        levelTimerRef.current = null;
      }
      // stop() triggers ondataavailable (final chunk) then onstop asynchronously
      // Resources are released in the onstop handler, NOT here
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
    }
  }, [clearTimer, isRecording]);

  const pause = useCallback(() => {
    if (mediaRecorderRef.current && isRecording && !isPaused) {
      mediaRecorderRef.current.pause();
      pausedDurationRef.current += Date.now() - startTimeRef.current;
      clearTimer();
      setIsPaused(true);
    }
  }, [clearTimer, isRecording, isPaused]);

  const resume = useCallback(() => {
    if (mediaRecorderRef.current && isRecording && isPaused) {
      mediaRecorderRef.current.resume();
      startTimeRef.current = Date.now();
      timerRef.current = window.setInterval(() => {
        const elapsed = Date.now() - startTimeRef.current + pausedDurationRef.current;
        setDuration(Math.floor(elapsed / 1000));
      }, 100);
      setIsPaused(false);
    }
  }, [isRecording, isPaused]);

  const reset = useCallback(() => {
    cancelledRef.current = true;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    clearTimer();
    releaseResources();
    setAudioBlob(null);
    setDuration(0);
    setAudioLevel(0);
    setError(null);
    setIsRecording(false);
    setIsPaused(false);
    pausedDurationRef.current = 0;
    chunksRef.current = [];
  }, [clearTimer, releaseResources]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearTimer();
      if (levelTimerRef.current) {
        clearInterval(levelTimerRef.current);
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      releaseResources();
    };
  }, [clearTimer, releaseResources]);

  return {
    isRecording,
    isPaused,
    duration,
    audioBlob,
    analyserNode,
    audioLevel,
    start,
    stop,
    pause,
    resume,
    reset,
    error,
  };
}
