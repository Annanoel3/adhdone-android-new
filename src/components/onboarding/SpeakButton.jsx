import React, { useEffect, useRef, useState } from 'react';
import { Mic, Square, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { trackFire } from '@/lib/appTrack';

// TALK INSTEAD OF TYPE, ON EVERY ONBOARDING BOX (Anna, Nov 29 2026: "Add the
// talk instead of type to all parts of onboarding"). One tap starts, a second
// tap stops, and what was heard lands in the box, so they can see it and fix
// it before tapping Send or Add it. Nothing is sent on its own.
//
// The clip goes straight to transcribeAudioNew on the private OpenAI key, the
// way Support Space and Parking Lot voice typing send it. Not VoiceTaskInput:
// that one uploads the clip to Base44's file storage and uses Base44's own
// transcription, which spends the app's integration credits.
//
// `field` is which box it sits under ('name', 'task', 'about', 'more'); the
// onboarding_mic event keeps only that and what happened, never the words.
const MAX_SECONDS = 45;

function pickType() {
  const tries = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
  try {
    for (const t of tries) if (window.MediaRecorder?.isTypeSupported?.(t)) return t;
  } catch (e) { /* the phone picks */ }
  return '';
}

const toBase64 = (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result || '').split(',')[1] || '');
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(blob);
});

export default function SpeakButton({ onText, field = '', disabled = false, className = '' }) {
  // 'idle' | 'recording' | 'working'
  const [state, setState] = useState('idle');
  const [note, setNote] = useState('');
  const recRef = useRef(null);
  const streamRef = useRef(null);
  const timerRef = useRef(null);
  const mounted = useRef(true);

  const log = (action) => {
    try { trackFire('onboarding_mic', { props: { field, action } }); } catch (e) { /* never in the way */ }
  };

  const release = () => {
    clearTimeout(timerRef.current);
    try { streamRef.current?.getTracks?.().forEach((t) => t.stop()); } catch (e) { /* already stopped */ }
    streamRef.current = null;
    window.__microphoneActive = false;
  };

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      // The card moved on while it was listening: stop without using it.
      try { if (recRef.current && recRef.current.state !== 'inactive') { recRef.current.onstop = null; recRef.current.stop(); } } catch (e) { /* already stopped */ }
      release();
    };
  }, []);

  const start = async () => {
    setNote('');
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setNote("Talking isn't available here. Type it instead.");
      log('unsupported');
      return;
    }
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch (e) {
      const denied = e?.name === 'NotAllowedError' || e?.name === 'PermissionDeniedError';
      setNote(denied ? 'The microphone is turned off for ADHDone. You can type it instead.' : "Couldn't start the microphone. You can type it instead.");
      log(denied ? 'denied' : 'error');
      return;
    }
    if (!mounted.current) { stream.getTracks().forEach((t) => t.stop()); return; }
    streamRef.current = stream;
    const type = pickType();
    let rec;
    try {
      rec = type ? new MediaRecorder(stream, { mimeType: type }) : new MediaRecorder(stream);
    } catch (e) {
      release();
      setNote("Couldn't start the microphone. You can type it instead.");
      log('error');
      return;
    }
    const chunks = [];
    rec.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
    rec.onstop = async () => {
      const blobType = rec.mimeType || type || 'audio/webm';
      release();
      const blob = new Blob(chunks, { type: blobType });
      if (!mounted.current) return;
      if (!blob.size) { setState('idle'); setNote("Didn't catch that. Try again?"); log('empty'); return; }
      setState('working');
      try {
        const ext = blobType.includes('mp4') ? 'mp4' : blobType.includes('ogg') ? 'ogg' : 'webm';
        const audio_base64 = await toBase64(blob);
        const res = await base44.functions.invoke('transcribeAudioNew', { audio_base64, filename: `onboarding-${Date.now()}.${ext}` });
        const heard = String(res?.data?.text || '').trim();
        if (!mounted.current) return;
        if (heard) {
          onText?.(heard);
          log('text');
        } else {
          setNote("Didn't catch that. Try again?");
          log('empty');
        }
      } catch (e) {
        if (mounted.current) setNote("Couldn't hear that one. Try again, or type it.");
        log('error');
      } finally {
        if (mounted.current) setState('idle');
      }
    };
    recRef.current = rec;
    window.__microphoneActive = true;
    rec.start();
    setState('recording');
    log('start');
    timerRef.current = setTimeout(() => { try { if (rec.state === 'recording') rec.stop(); } catch (e) { /* already stopped */ } }, MAX_SECONDS * 1000);
  };

  const stop = () => {
    try { if (recRef.current && recRef.current.state === 'recording') recRef.current.stop(); } catch (e) { release(); setState('idle'); }
  };

  const recording = state === 'recording';
  const working = state === 'working';

  return (
    <>
      <Button
        type="button"
        variant={recording ? 'destructive' : 'outline'}
        onClick={recording ? stop : start}
        disabled={disabled || working}
        aria-label={recording ? 'Stop and use what I said' : 'Say it instead of typing'}
        title={recording ? 'Tap to stop' : 'Say it'}
        className={`h-11 w-11 p-0 shrink-0 ${recording ? 'animate-pulse' : ''} ${className}`}
      >
        {working ? <Loader2 className="w-5 h-5 animate-spin" /> : recording ? <Square className="w-4 h-4" /> : <Mic className="w-5 h-5" />}
      </Button>
      {(recording || note) && (
        // Its own line under the whole row (the rows are flex-wrap; order-last
        // keeps Add it / Skip on the row instead of under this line).
        <p className="basis-full order-last text-xs text-muted-foreground" aria-live="polite">
          {recording ? 'Listening... tap the square when you’re done.' : note}
        </p>
      )}
    </>
  );
}

// What was heard, added to what's already in the box (or put in an empty one).
export const addHeard = (prev, heard, { replace = false } = {}) => {
  const said = String(heard || '').trim();
  if (replace || !String(prev || '').trim()) return said;
  return `${String(prev).trim()} ${said}`;
};

// A name said out loud comes back as a sentence ("Sam."): just the name.
export const cleanSpokenName = (heard) => String(heard || '')
  .trim()
  .replace(/^(my name is|i'm|i am|it's|call me)\s+/i, '')
  .replace(/[.!?,]+$/g, '')
  .trim();
