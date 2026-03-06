"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Toolbar } from "./toolbar";
import { Canvas } from "./canvas";
import { Timeline } from "./timeline";
import { Sidebar } from "./sidebar";
import { AIPrompt, AIPromptButton } from "./ai-prompt";
import { ExportDialog } from "./export-dialog";
import { SettingsDialog } from "./settings-dialog";
import { useEditorStore } from "@/store/editor-store";
import { Download, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function VideoEditor() {
  const [showAIPrompt, setShowAIPrompt] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { addLayer, project, selectLayer } = useEditorStore();

  const handleImport = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    const isVideo = file.type.startsWith("video/");
    const isImage = file.type.startsWith("image/");

    if (isVideo) {
      const id = addLayer({
        type: "video",
        name: file.name,
        visible: true,
        locked: false,
        opacity: 1,
        position: { x: 0, y: 0 },
        size: { width: project.width, height: project.height },
        rotation: 0,
        startTime: project.currentTime,
        endTime: Math.min(project.currentTime + 10, project.duration),
        animations: [],
        effects: [],
        src: url,
        volume: 1,
        playbackRate: 1,
        loop: false,
      } as any);
      selectLayer(id);
    } else if (isImage) {
      const id = addLayer({
        type: "image",
        name: file.name,
        visible: true,
        locked: false,
        opacity: 1,
        position: { x: 100, y: 100 },
        size: { width: 400, height: 300 },
        rotation: 0,
        startTime: project.currentTime,
        endTime: Math.min(project.currentTime + 5, project.duration),
        animations: [],
        effects: [],
        src: url,
        borderRadius: 0,
      } as any);
      selectLayer(id);
    }

    e.target.value = "";
  };

  return (
    <div className="h-screen flex flex-col bg-neutral-950 overflow-hidden">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,video/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Toolbar */}
      <Toolbar
        onExport={() => setShowExport(true)}
        onImport={handleImport}
        onSettings={() => setShowSettings(true)}
      />

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Canvas Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <Canvas className="flex-1" />

          {/* Quick Actions Bar */}
          <div className="h-12 px-4 flex items-center justify-between border-t border-white/5 glass">
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                className="gap-2"
                onClick={() => setShowAIPrompt(true)}
              >
                <Sparkles className="w-4 h-4 text-primary-400" />
                AI Generate
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="primary"
                size="sm"
                className="gap-2"
                onClick={() => setShowExport(true)}
              >
                <Download className="w-4 h-4" />
                Export
              </Button>
            </div>
          </div>

          {/* Timeline */}
          <Timeline />
        </div>

        {/* Sidebar */}
        <Sidebar />
      </div>

      {/* AI Prompt Modal */}
      <AIPrompt isOpen={showAIPrompt} onClose={() => setShowAIPrompt(false)} />

      {/* Export Dialog */}
      <ExportDialog isOpen={showExport} onClose={() => setShowExport(false)} />

      {/* Settings Dialog */}
      <SettingsDialog isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  );
}
