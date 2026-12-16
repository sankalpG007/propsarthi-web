import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, SkipForward } from 'lucide-react';
import introVideo from '../assets/app_intro.mp4';
import logoMark from '../assets/propsarthi_logo_mark.png';

const INTRO_SEEN_KEY = 'propsarthi_intro_seen_v1';

export default function IntroSplash({ children }) {
  const [showIntro, setShowIntro] = useState(() => {
    try {
      return !sessionStorage.getItem(INTRO_SEEN_KEY);
    } catch {
      return false;
    }
  });
  const [isMuted, setIsMuted] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);
  const videoRef = useRef(null);

  const handleFinish = () => {
    setFadeOut(true);
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, 'true');
    } catch {
      // Ignore storage restrictions in private browsing
    }
    setTimeout(() => {
      setShowIntro(false);
    }, 300);
  };

  useEffect(() => {
    if (!showIntro || !videoRef.current) return;
    const playPromise = videoRef.current.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        handleFinish();
      });
    }
  }, [showIntro]);

  const toggleAudio = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted((prev) => !prev);
  };

  return (
    <>
      {showIntro && (
        <div
          className={`fixed inset-0 z-50 h-[100dvh] w-screen overflow-hidden bg-[#0B2559] transition-opacity duration-300 ${
            fadeOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <video
            ref={videoRef}
            src={introVideo}
            autoPlay
            muted={isMuted}
            playsInline
            preload="auto"
            onEnded={handleFinish}
            onError={handleFinish}
            className="h-full w-full object-cover object-center"
          />

          <div className="absolute top-5 left-5 flex items-center gap-2 rounded-xl bg-[#0B2559]/80 px-3 py-2 backdrop-blur-md border border-white/10">
            <img src={logoMark} alt="PropSarthi" className="h-8 w-auto" />
          </div>

          <div className="absolute bottom-8 right-6 flex items-center gap-3">
            <button
              type="button"
              onClick={toggleAudio}
              aria-label={isMuted ? 'Unmute intro video' : 'Mute intro video'}
              className="flex items-center gap-2 rounded-full bg-white/15 px-4 py-2.5 text-sm font-medium text-white backdrop-blur-md border border-white/20 hover:bg-white/25 transition"
            >
              {isMuted ? (
                <VolumeX className="h-4 w-4 text-[#F5B800]" />
              ) : (
                <Volume2 className="h-4 w-4 text-[#F5B800]" />
              )}
              <span>{isMuted ? 'Unmute' : 'Sound On'}</span>
            </button>

            <button
              type="button"
              onClick={handleFinish}
              className="flex items-center gap-2 rounded-full bg-[#F5B800] px-6 py-2.5 text-sm font-bold text-[#0B2559] shadow-lg hover:bg-[#ffd038] active:scale-95 transition cursor-pointer"
            >
              <span>Skip Intro</span>
              <SkipForward className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {children}
    </>
  );
}