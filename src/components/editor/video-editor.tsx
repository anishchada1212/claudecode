"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Toolbar } from "./toolbar";
import { Canvas } from "./canvas";
import { Timeline } from "./timeline";
import { Sidebar } from "./sidebar";
import { AIPrompt, AIPromptButton } from "./ai-prompt";
import { ExportDialog } from "./export-dialog";
import { useEditorStore } from "@/store/editor-store";
import { Download, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function VideoEditor() {
  const [showAIPrompt, setShowAIPrompt] = useState(false);
  const [showExport, setShowExport] = useState(false);

  return (
    <div className="h-screen flex flex-col bg-neutral-950 overflow-hidden">
      {/* Toolbar */}
      <Toolbar />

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
    </div>
  );
}
