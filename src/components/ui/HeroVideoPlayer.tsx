"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import { Play, Pause, Volume2, VolumeX, RotateCcw, ShieldCheck } from "lucide-react";
import { isUnoptimizedImageSrc } from "@/lib/utils";

interface HeroVideoPlayerProps {
  posterUrl?: string;
  posterAlt?: string;
  videoUrl?: string;
  showVideo?: boolean;
  badgeVerified?: string;
  badgeLocation?: string;
}

export default function HeroVideoPlayer({
  posterUrl = "/images/chauffeur-indian.jpg",
  posterAlt = "Professional Indian Acting Driver for Personal Cars",
  videoUrl = "/videos/heroclip.mp4",
  showVideo = true,
  badgeVerified,
  badgeLocation,
}: HeroVideoPlayerProps) {
  const [videoRequested, setVideoRequested] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleStartVideo = () => {
    setVideoRequested(true);
    setIsPlaying(true);
  };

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

  const resolvedPoster = posterUrl || "/images/chauffeur-indian.jpg";

  return (
    <div className="relative rounded-3xl overflow-hidden border border-white/10 shadow-2xl group bg-brand-navy-deep isolate transform-gpu">
      {/* 1. Optimized LCP Hero Image + Click-to-Load Video */}
      <div className="relative w-full h-[280px] sm:h-[380px] lg:h-[450px] overflow-hidden rounded-3xl isolate">
        {showVideo && videoUrl && videoRequested ? (
          <video
            key={videoUrl}
            ref={videoRef}
            autoPlay
            loop
            muted={isMuted}
            playsInline
            onLoadedData={() => setIsLoaded(true)}
            poster={resolvedPoster}
            className="absolute inset-0 w-full h-full object-cover object-center rounded-3xl transition-transform duration-700 group-hover:scale-105 pointer-events-auto"
          >
            <source
              src={videoUrl}
              type={
                videoUrl.toLowerCase().includes(".webm")
                  ? "video/webm"
                  : videoUrl.toLowerCase().includes(".mov")
                  ? "video/quicktime"
                  : "video/mp4"
              }
            />
          </video>
        ) : null}

        {/* Primary LCP Hero Photo */}
        <Image
          src={resolvedPoster}
          alt={posterAlt}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          loading="eager"
          fetchPriority="high"
          unoptimized={isUnoptimizedImageSrc(resolvedPoster)}
          className={`object-cover object-center rounded-3xl transition-opacity duration-500 pointer-events-none ${
            showVideo && videoUrl && videoRequested && isLoaded ? "opacity-0" : "opacity-100"
          }`}
        />

        {/* Gradient dark overlays for cinematic depth and contrast */}
        <div
          className="absolute inset-0 rounded-3xl bg-gradient-to-t from-brand-navy via-brand-navy/30 to-transparent opacity-80 pointer-events-none"
          aria-hidden="true"
        />

        {(badgeVerified || badgeLocation) && (
          <div className="absolute bottom-4 left-4 right-4 z-10 flex items-center justify-between gap-2 text-xs pointer-events-none">
            {badgeVerified && (
              <span className="inline-flex items-center gap-1.5 bg-emerald-500/90 text-white font-bold px-3 py-1 rounded-full shadow-md">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{badgeVerified}</span>
              </span>
            )}
            {badgeLocation && (
              <span className="bg-black/50 text-white/90 backdrop-blur-md px-3 py-1 rounded-full font-medium">
                {badgeLocation}
              </span>
            )}
          </div>
        )}
      </div>

      {/* 2. Top-right Video Player Controls (Click-to-load before play) */}
      {showVideo && videoUrl && (
        <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
          {!videoRequested ? (
            <button
              type="button"
              onClick={handleStartVideo}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-brand-navy/85 hover:bg-brand-navy text-white border border-white/20 backdrop-blur-md shadow-md text-xs font-bold transition-[background-color,transform] duration-150 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
              title="Play Driver Introduction Video"
              aria-label="Play Driver Introduction Video"
            >
              <Play className="w-3.5 h-3.5 fill-current text-brand-orange" aria-hidden="true" />
              <span>Watch Clip</span>
            </button>
          ) : (
            <>
              <button
                type="button"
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
                type="button"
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
                type="button"
                onClick={handleRestart}
                className="p-2.5 rounded-full bg-brand-navy/80 hover:bg-brand-navy text-white border border-white/20 backdrop-blur-md shadow-md transition-[background-color,transform] duration-150 hover:scale-105 active:scale-95 hidden sm:flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
                title="Restart Video"
                aria-label="Restart Video"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
