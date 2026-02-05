"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Download,
  X,
  Film,
  Image,
  FileVideo,
  Loader2,
  Check,
  Linkedin,
  Twitter,
  Instagram,
  Youtube,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEditorStore } from "@/store/editor-store";
import { videoPresets } from "@/lib/brand";
import { cn } from "@/lib/utils";

interface ExportDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

type ExportFormat = "mp4" | "webm" | "gif" | "png" | "jpg";
type ExportQuality = "low" | "medium" | "high" | "ultra";

const platforms = [
  { id: "linkedin", name: "LinkedIn", icon: Linkedin, presets: videoPresets.linkedin },
  { id: "twitter", name: "Twitter/X", icon: Twitter, presets: videoPresets.twitter },
  { id: "instagram", name: "Instagram", icon: Instagram, presets: videoPresets.instagram },
  { id: "youtube", name: "YouTube", icon: Youtube, presets: videoPresets.youtube },
];

export function ExportDialog({ isOpen, onClose }: ExportDialogProps) {
  const { project, editorState, setExporting } = useEditorStore();

  const [format, setFormat] = useState<ExportFormat>("mp4");
  const [quality, setQuality] = useState<ExportQuality>("high");
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportComplete, setExportComplete] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    setExportProgress(0);
    setExporting(true, 0);

    // Simulate export progress
    const totalFrames = project.duration * project.fps;
    const frameTime = 1000 / 60; // 60fps simulation

    for (let frame = 0; frame <= totalFrames; frame++) {
      await new Promise((resolve) => setTimeout(resolve, frameTime / 10));
      const progress = (frame / totalFrames) * 100;
      setExportProgress(progress);
      setExporting(true, progress);
    }

    // Simulate final processing
    await new Promise((resolve) => setTimeout(resolve, 500));

    setIsExporting(false);
    setExportComplete(true);
    setExporting(false, 100);

    // Reset after showing complete state
    setTimeout(() => {
      setExportComplete(false);
      onClose();
    }, 2000);
  };

  const getCurrentPresets = () => {
    if (!selectedPlatform) return null;
    const platform = platforms.find((p) => p.id === selectedPlatform);
    return platform?.presets || null;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={!isExporting ? onClose : undefined}
          />

          {/* Modal */}
          <motion.div
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-lg"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
          >
            <div className="glass-card rounded-2xl p-6 mx-4">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-gradient-to-r from-primary-600/20 to-secondary-600/20">
                    <Download className="w-5 h-5 text-primary-400" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-white">Export Video</h2>
                    <p className="text-sm text-white/50">
                      {project.width}x{project.height} • {project.duration}s • {project.fps}fps
                    </p>
                  </div>
                </div>
                {!isExporting && (
                  <Button variant="ghost" size="icon" onClick={onClose}>
                    <X className="w-5 h-5" />
                  </Button>
                )}
              </div>

              {!isExporting && !exportComplete ? (
                <>
                  {/* Platform Selection */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-white/70 mb-2">
                      Platform
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {platforms.map((platform) => (
                        <button
                          key={platform.id}
                          className={cn(
                            "flex flex-col items-center gap-1 p-3 rounded-lg transition-all",
                            selectedPlatform === platform.id
                              ? "bg-primary-600/20 border border-primary-500/30"
                              : "bg-white/5 hover:bg-white/10"
                          )}
                          onClick={() => {
                            setSelectedPlatform(platform.id);
                            setSelectedPreset(null);
                          }}
                        >
                          <platform.icon className="w-5 h-5" />
                          <span className="text-xs">{platform.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Preset Selection */}
                  {selectedPlatform && getCurrentPresets() && (
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-white/70 mb-2">
                        Size Preset
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {Object.entries(getCurrentPresets()!).map(([key, preset]) => (
                          <button
                            key={key}
                            className={cn(
                              "flex items-center gap-2 p-3 rounded-lg transition-all text-left",
                              selectedPreset === key
                                ? "bg-primary-600/20 border border-primary-500/30"
                                : "bg-white/5 hover:bg-white/10"
                            )}
                            onClick={() => setSelectedPreset(key)}
                          >
                            <div className="flex-1">
                              <span className="text-sm block">{preset.name}</span>
                              <span className="text-xs text-white/50">
                                {preset.width}x{preset.height}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Format & Quality */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div>
                      <label className="block text-sm font-medium text-white/70 mb-2">
                        Format
                      </label>
                      <Select value={format} onValueChange={(v) => setFormat(v as ExportFormat)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="mp4">MP4 (H.264)</SelectItem>
                          <SelectItem value="webm">WebM (VP9)</SelectItem>
                          <SelectItem value="gif">GIF</SelectItem>
                          <SelectItem value="png">PNG Sequence</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white/70 mb-2">
                        Quality
                      </label>
                      <Select value={quality} onValueChange={(v) => setQuality(v as ExportQuality)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low (faster)</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="ultra">Ultra (slower)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Export Button */}
                  <Button
                    variant="primary"
                    className="w-full"
                    onClick={handleExport}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export {format.toUpperCase()}
                  </Button>
                </>
              ) : (
                <>
                  {/* Export Progress */}
                  <div className="py-8">
                    {exportComplete ? (
                      <motion.div
                        className="flex flex-col items-center gap-4"
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                      >
                        <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center">
                          <Check className="w-8 h-8 text-green-500" />
                        </div>
                        <div className="text-center">
                          <h3 className="text-lg font-semibold text-white">Export Complete!</h3>
                          <p className="text-sm text-white/50 mt-1">
                            Your video is ready to download
                          </p>
                        </div>
                      </motion.div>
                    ) : (
                      <div className="flex flex-col items-center gap-4">
                        <div className="relative">
                          <Loader2 className="w-12 h-12 text-primary-400 animate-spin" />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-xs font-medium">
                              {Math.round(exportProgress)}%
                            </span>
                          </div>
                        </div>
                        <div className="w-full">
                          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                            <motion.div
                              className="h-full bg-gradient-to-r from-primary-600 to-secondary-600"
                              initial={{ width: 0 }}
                              animate={{ width: `${exportProgress}%` }}
                              transition={{ duration: 0.1 }}
                            />
                          </div>
                          <p className="text-sm text-white/50 text-center mt-2">
                            Exporting frames...
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
