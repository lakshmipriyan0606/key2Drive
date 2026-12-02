"use client";

import React, { useState, useRef, useEffect } from "react";
import { Play, Pause, Volume2, VolumeX, RotateCcw } from "lucide-react";

export default function HeroVideoPlayer() {
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // Respect user's motion preference (Vercel Web Interface Guidelines)
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setIsPlaying(false);
      return;
    }

    // Attempt auto-play safely in both real browsers and jsdom test environments
    if (videoRef.current) {
      try {
        const playPromise = videoRef.current.play();
        if (playPromise !== undefined && typeof playPromise.then === "function") {
          playPromise
            .then(() => setIsPlaying(true))
            .catch(() => setIsPlaying(false));
        }
      } catch {
        // Silently handle environments where media playback is mocked or disabled
      }
    }
  }, []);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      try {
        videoRef.current.pause();
      } catch {}
      setIsPlaying(false);
    } else {
      try {
        const p = videoRef.current.play();
        if (p !== undefined && typeof p.then === "function") {
          p.catch(() => {});
        }
      } catch {}
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleRestart = () => {
    if (!videoRef.current) return;
    try {
      videoRef.current.currentTime = 0;
      const p = videoRef.current.play();
      if (p !== undefined && typeof p.then === "function") {
        p.catch(() => {});
      }
    } catch {}
    setIsPlaying(true);
  };

  return (
    <div className="relative rounded-3xl overflow-hidden border border-white/10 shadow-2xl group bg-brand-navy-deep isolate transform-gpu">
      {/* 1. Automotive Video Clip with Fallback Poster strictly positioned within card bounds */}
      <div className="relative w-full h-[280px] sm:h-[380px] lg:h-[450px] overflow-hidden rounded-3xl isolate">
        <video
          ref={videoRef}
          autoPlay
          loop
          muted={isMuted}
          playsInline
          onLoadedData={() => setIsLoaded(true)}
          poster="/images/chauffeur-indian.jpg"
          className="absolute inset-0 w-full h-full object-cover object-center rounded-3xl transition-transform duration-700 group-hover:scale-105 pointer-events-auto"
        >
          <source src="/videos/heroclip.mp4" type="video/mp4" />
        </video>

        {/* Fallback poster while initializing */}
        <img
          src="/images/chauffeur-indian.jpg"
          alt="Professional Indian Acting Driver for Personal Cars"
          width={800}
          height={450}
          className={`absolute inset-0 w-full h-full object-cover object-center rounded-3xl transition-opacity duration-500 pointer-events-none ${
            isLoaded ? "opacity-0" : "opacity-100"
          }`}
          loading="eager"
        />

        {/* Gradient dark overlays for cinematic depth and contrast */}
        <div className="absolute inset-0 rounded-3xl bg-gradient-to-t from-brand-navy via-brand-navy/30 to-transparent opacity-80 pointer-events-none" aria-hidden="true" />
      </div>

      {/* 2. Top-right Video Player Controls (Play/Pause, Mute/Unmute, Restart) */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
        <button
          onClick={togglePlay}
          className="p-2.5 rounded-full bg-brand-navy/80 hover:bg-brand-navy text-white border border-white/20 backdrop-blur-md shadow-md transition-[background-color,transform] duration-150 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
          title={isPlaying ? "Pause Video" : "Play Video"}
          aria-label={isPlaying ? "Pause Video" : "Play Video"}
        >
          {isPlaying ? (
            <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
          ) : (
            <Play className="w-3.5 h-3.5 fill-current ml-0.5" aria-hidden="true" />
          )}
        </button>

        <button
          onClick={toggleMute}
          className="p-2.5 rounded-full bg-brand-navy/80 hover:bg-brand-navy text-white border border-white/20 backdrop-blur-md shadow-md transition-[background-color,transform] duration-150 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
          title={isMuted ? "Unmute Sound" : "Mute Sound"}
          aria-label={isMuted ? "Unmute Sound" : "Mute Sound"}
        >
          {isMuted ? (
            <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Volume2 className="w-3.5 h-3.5 text-brand-orange" aria-hidden="true" />
          )}
        </button>

        <button
          onClick={handleRestart}
          className="p-2.5 rounded-full bg-brand-navy/80 hover:bg-brand-navy text-white border border-white/20 backdrop-blur-md shadow-md transition-[background-color,transform] duration-150 hover:scale-105 active:scale-95 hidden sm:flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
          title="Restart Video"
          aria-label="Restart Video"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
