"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Settings, X, Monitor, Sliders, Keyboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEditorStore } from "@/store/editor-store";
import { cn } from "@/lib/utils";

interface SettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsDialog({ isOpen, onClose }: SettingsDialogProps) {
  const { project, editorState, setProject, setDimensions, setDuration } = useEditorStore();
  const [activeTab, setActiveTab] = useState<"project" | "editor" | "shortcuts">("project");

  const tabs = [
    { id: "project", label: "Project", icon: Monitor },
    { id: "editor", label: "Editor", icon: Sliders },
    { id: "shortcuts", label: "Shortcuts", icon: Keyboard },
  ] as const;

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
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-2xl"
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
                    <Settings className="w-5 h-5 text-primary-400" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-white">Settings</h2>
                    <p className="text-sm text-white/50">Configure your project and editor</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={onClose}>
                  <X className="w-5 h-5" />
                </Button>
              </div>

              {/* Tabs */}
              <div className="flex gap-2 mb-6">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-lg transition-all",
                      activeTab === tab.id
                        ? "bg-primary-600/20 text-white"
                        : "text-white/60 hover:text-white hover:bg-white/5"
                    )}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    <tab.icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Content */}
              <div className="space-y-6">
                {activeTab === "project" && (
                  <>
                    <div>
                      <Input
                        label="Project Name"
                        value={project.name}
                        onChange={(e) => setProject({ name: e.target.value })}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-white/70 mb-2">
                          Canvas Size
                        </label>
                        <Select
                          value={`${project.width}x${project.height}`}
                          onValueChange={(value) => {
                            const [w, h] = value.split("x").map(Number);
                            setDimensions(w, h);
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1920x1080">1920x1080 (16:9)</SelectItem>
                            <SelectItem value="1080x1920">1080x1920 (9:16)</SelectItem>
                            <SelectItem value="1080x1080">1080x1080 (1:1)</SelectItem>
                            <SelectItem value="1200x628">1200x628 (LinkedIn)</SelectItem>
                            <SelectItem value="1080x1350">1080x1350 (4:5)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-white/70 mb-2">
                          Frame Rate
                        </label>
                        <Select
                          value={String(project.fps)}
                          onValueChange={(value) => setProject({ fps: parseInt(value) })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="24">24 fps</SelectItem>
                            <SelectItem value="30">30 fps</SelectItem>
                            <SelectItem value="60">60 fps</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-white/70 mb-2">
                        Duration: {project.duration}s
                      </label>
                      <Slider
                        value={[project.duration]}
                        min={1}
                        max={60}
                        step={1}
                        onValueChange={([value]) => setDuration(value)}
                      />
                    </div>
                  </>
                )}

                {activeTab === "editor" && (
                  <>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-white">Show Grid</p>
                        <p className="text-xs text-white/50">Display alignment grid on canvas</p>
                      </div>
                      <div className="text-sm text-white/60">
                        {editorState.showGrid ? "On" : "Off"} (toggle with G key)
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-white">Snap to Grid</p>
                        <p className="text-xs text-white/50">Snap elements to grid when moving</p>
                      </div>
                      <div className="text-sm text-white/60">
                        {editorState.snapToGrid ? "On" : "Off"}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-white/70 mb-2">
                        Zoom: {Math.round(editorState.zoom * 100)}%
                      </label>
                      <p className="text-xs text-white/50 mb-2">Use scroll or +/- keys to zoom</p>
                    </div>
                  </>
                )}

                {activeTab === "shortcuts" && (
                  <div className="space-y-3">
                    {[
                      { key: "Space", action: "Play/Pause" },
                      { key: "G", action: "Toggle Grid" },
                      { key: "V", action: "Select Tool" },
                      { key: "T", action: "Text Tool" },
                      { key: "H", action: "Hand/Pan Tool" },
                      { key: "Delete", action: "Delete Selected" },
                      { key: "Cmd/Ctrl + D", action: "Duplicate" },
                      { key: "Cmd/Ctrl + Z", action: "Undo" },
                      { key: "Cmd/Ctrl + Shift + Z", action: "Redo" },
                      { key: "+/-", action: "Zoom In/Out" },
                    ].map((shortcut) => (
                      <div
                        key={shortcut.key}
                        className="flex items-center justify-between p-2 bg-white/5 rounded-lg"
                      >
                        <span className="text-sm text-white/70">{shortcut.action}</span>
                        <kbd className="px-2 py-1 text-xs bg-white/10 rounded font-mono">
                          {shortcut.key}
                        </kbd>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="flex justify-end mt-6 pt-4 border-t border-white/10">
                <Button variant="primary" onClick={onClose}>
                  Done
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
