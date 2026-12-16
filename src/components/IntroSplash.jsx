import { useEffect, useRef, useState } from 'react';
import { SkipForward, Volume2, VolumeX } from 'lucide-react';
import introVideo from '../assets/app_intro.mp4';
import logoMark from '../assets/propsarthi_logo_mark.png';

const INTRO_STORAGE_KEY = 'propsarthi_intro_seen_v1';

export default function IntroSplash({ children }) {
  const videoRef = useRef(null);
  const [visible, setVisible] = useState(() => !sessionStorage.getItem(INTRO_STORAGE_KEY));
  const [fading, setFading] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const handleReplay = () => {
      sessionStorage.removeItem(INTRO_STORAGE_KEY);
      setFading(false);
      setVisible(true);
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().catch(() => {});
      }
    };
    window.addEventListener('propsarthi:replay-intro', handleReplay);
    return () => window.removeEventListener('propsarthi:replay-intro', handleReplay);
  }, []);

  const dismissIntro = () => {
    if (fading) return;
    sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
    setFading(true);
    setTimeout(() => {
      setVisible(false);
      setFading(false);
    }, 350);
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    if (videoRef.current) {
      videoRef.current.muted = next;
    }
  };

  return (
    <>
      {children}
      {visible && (
        <div
          className={`fixed inset-0 z-50 flex items-center justify-center bg-[#0B2559] transition-opacity duration-350 ${
            fading ? 'opacity-0' : 'opacity-100'
          }`}
        >
          {/* Top-left Brand Mark */}
          <div className="absolute left-4 top-4 z-10 rounded-xl bg-[#0B2559]/80 px-3 py-2 backdrop-blur-sm">
            <img src={logoMark} alt="PropSarthi" className="h-7 w-auto object-contain" />
          </div>

          {/* Full-screen Video */}
          <video
            ref={videoRef}
            src={introVideo}
            autoPlay
            muted={muted}
            playsInline
            preload="auto"
            onEnded={dismissIntro}
            onError={dismissIntro}
            className="h-full w-full object-contain md:object-cover"
          />

          {/* Bottom-right Controls */}
          <div className="absolute bottom-6 right-6 z-10 flex items-center gap-3">
            <button
              type="button"
              onClick={toggleMute}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition hover:bg-white/25"
              aria-label={muted ? 'Unmute intro' : 'Mute intro'}
            >
              {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            </button>

            <button
              type="button"
              onClick={dismissIntro}
              className="inline-flex items-center gap-2 rounded-full bg-[#F5B800] px-5 py-2.5 text-sm font-bold text-[#0B2559] shadow-lg transition hover:bg-[#E0A800]"
            >
              Skip Intro
              <SkipForward className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
