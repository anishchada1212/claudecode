"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { useEditorStore } from "@/store/editor-store";
import { formatTime } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function Timeline() {
  const {
    project,
    setCurrentTime,
    togglePlayback,
    play,
    pause,
  } = useEditorStore();

  const timelineRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const animationRef = useRef<number>();

  // Playback animation loop
  useEffect(() => {
    if (project.isPlaying) {
      const startTime = performance.now();
      const startPosition = project.currentTime;

      const animate = (currentTimestamp: number) => {
        const elapsed = (currentTimestamp - startTime) / 1000;
        const newTime = startPosition + elapsed;

        if (newTime >= project.duration) {
          setCurrentTime(0);
          pause();
        } else {
          setCurrentTime(newTime);
          animationRef.current = requestAnimationFrame(animate);
        }
      };

      animationRef.current = requestAnimationFrame(animate);
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [project.isPlaying, project.duration, pause, setCurrentTime]);

  const handleTimelineClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!timelineRef.current) return;

      const rect = timelineRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const percentage = x / rect.width;
      const newTime = percentage * project.duration;

      setCurrentTime(Math.max(0, Math.min(newTime, project.duration)));
    },
    [project.duration, setCurrentTime]
  );

  const handleTimelineDrag = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!isDragging || !timelineRef.current) return;

      const rect = timelineRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const percentage = Math.max(0, Math.min(1, x / rect.width));
      const newTime = percentage * project.duration;

      setCurrentTime(newTime);
    },
    [isDragging, project.duration, setCurrentTime]
  );

  const playheadPosition = (project.currentTime / project.duration) * 100;

  // Generate time markers
  const markerCount = Math.ceil(project.duration);
  const markers = Array.from({ length: markerCount + 1 }, (_, i) => i);

  return (
    <div className="h-32 glass border-t border-white/5 flex flex-col">
      {/* Playback Controls */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/5">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCurrentTime(0)}
            title="Go to start"
          >
            <SkipBack className="w-4 h-4" />
          </Button>

          <Button
            variant="primary"
            size="icon"
            onClick={togglePlayback}
            className="w-10 h-10"
            title={project.isPlaying ? "Pause" : "Play"}
          >
            {project.isPlaying ? (
              <Pause className="w-5 h-5" />
            ) : (
              <Play className="w-5 h-5 ml-0.5" />
            )}
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCurrentTime(project.duration)}
            title="Go to end"
          >
            <SkipForward className="w-4 h-4" />
          </Button>

          <div className="w-px h-6 bg-white/10 mx-2" />

          <span className="text-sm font-mono text-white/60 w-28">
            {formatTime(project.currentTime)} / {formatTime(project.duration)}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMuted(!isMuted)}
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </Button>
          <div className="w-24">
            <Slider
              value={[isMuted ? 0 : 100]}
              max={100}
              step={1}
              disabled={isMuted}
            />
          </div>
        </div>
      </div>

      {/* Timeline Track */}
      <div className="flex-1 px-4 py-2 overflow-x-auto custom-scrollbar">
        <div className="relative h-full min-w-full">
          {/* Time markers */}
          <div className="absolute top-0 left-0 right-0 h-5 flex">
            {markers.map((marker) => (
              <div
                key={marker}
                className="absolute text-xs text-white/40"
                style={{ left: `${(marker / project.duration) * 100}%` }}
              >
                {formatTime(marker)}
              </div>
            ))}
          </div>

          {/* Timeline scrubber */}
          <div
            ref={timelineRef}
            className="absolute top-6 left-0 right-0 bottom-0 bg-white/5 rounded-lg cursor-pointer"
            onClick={handleTimelineClick}
            onMouseDown={() => setIsDragging(true)}
            onMouseMove={handleTimelineDrag}
            onMouseUp={() => setIsDragging(false)}
            onMouseLeave={() => setIsDragging(false)}
          >
            {/* Layer clips */}
            {project.layers.map((layer, index) => (
              <div
                key={layer.id}
                className={cn(
                  "timeline-clip",
                  "flex items-center px-2 text-xs text-white/80 truncate"
                )}
                style={{
                  left: `${(layer.startTime / project.duration) * 100}%`,
                  width: `${((layer.endTime - layer.startTime) / project.duration) * 100}%`,
                  top: `${index * 28 + 4}px`,
                  height: "24px",
                }}
                title={layer.name}
              >
                {layer.name}
              </div>
            ))}

            {/* Playhead */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-white z-10 pointer-events-none"
              style={{ left: `${playheadPosition}%` }}
            >
              <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-white rounded-full shadow-lg" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Mini timeline for quick scrubbing
export function MiniTimeline({ className }: { className?: string }) {
  const { project, setCurrentTime } = useEditorStore();
  const timelineRef = useRef<HTMLDivElement>(null);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!timelineRef.current) return;

    const rect = timelineRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    const newTime = percentage * project.duration;

    setCurrentTime(Math.max(0, Math.min(newTime, project.duration)));
  };

  return (
    <div
      ref={timelineRef}
      className={cn(
        "h-1.5 bg-white/10 rounded-full cursor-pointer overflow-hidden",
        className
      )}
      onClick={handleClick}
    >
      <div
        className="h-full bg-gradient-to-r from-primary-600 to-secondary-500 rounded-full transition-all duration-100"
        style={{ width: `${(project.currentTime / project.duration) * 100}%` }}
      />
    </div>
  );
}
