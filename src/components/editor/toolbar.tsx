"use client";

import {
  MousePointer2,
  Move,
  Type,
  Square,
  Hand,
  Grid3X3,
  Magnet,
  ZoomIn,
  ZoomOut,
  Undo2,
  Redo2,
  Download,
  Upload,
  Settings,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEditorStore } from "@/store/editor-store";
import type { Tool } from "@/types/editor";
import { cn } from "@/lib/utils";

const tools: { id: Tool; icon: typeof MousePointer2; label: string }[] = [
  { id: "select", icon: MousePointer2, label: "Select" },
  { id: "move", icon: Move, label: "Move" },
  { id: "text", icon: Type, label: "Text" },
  { id: "shape", icon: Square, label: "Shape" },
  { id: "hand", icon: Hand, label: "Pan" },
];

interface ToolbarProps {
  onExport?: () => void;
  onImport?: () => void;
  onSettings?: () => void;
}

export function Toolbar({ onExport, onImport, onSettings }: ToolbarProps) {
  const {
    editorState,
    setTool,
    setZoom,
    toggleGrid,
    toggleSnap,
  } = useEditorStore();

  return (
    <div className="flex items-center justify-between h-14 px-4 glass border-b border-white/5">
      {/* Left: Tools */}
      <div className="flex items-center gap-1">
        {tools.map((tool) => (
          <Button
            key={tool.id}
            variant="ghost"
            size="icon"
            onClick={() => setTool(tool.id)}
            className={cn(
              "relative",
              editorState.selectedTool === tool.id && "bg-white/10 text-white"
            )}
            title={tool.label}
          >
            <tool.icon className="w-4 h-4" />
          </Button>
        ))}

        <div className="w-px h-6 bg-white/10 mx-2" />

        <Button
          variant="ghost"
          size="icon"
          onClick={toggleGrid}
          className={cn(editorState.showGrid && "bg-white/10 text-white")}
          title="Toggle Grid"
        >
          <Grid3X3 className="w-4 h-4" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSnap}
          className={cn(editorState.snapToGrid && "bg-white/10 text-white")}
          title="Snap to Grid"
        >
          <Magnet className="w-4 h-4" />
        </Button>
      </div>

      {/* Center: Brand */}
      <div className="flex items-center gap-2">
        <Sparkles className="w-5 h-5 text-primary-400" />
        <span className="font-semibold text-gradient">Gradial Studio</span>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" title="Undo">
          <Undo2 className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" title="Redo">
          <Redo2 className="w-4 h-4" />
        </Button>

        <div className="w-px h-6 bg-white/10 mx-2" />

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setZoom(editorState.zoom - 0.1)}
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </Button>
        <span className="text-sm text-white/60 w-14 text-center">
          {Math.round(editorState.zoom * 100)}%
        </span>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setZoom(editorState.zoom + 0.1)}
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </Button>

        <div className="w-px h-6 bg-white/10 mx-2" />

        <Button variant="ghost" size="icon" title="Import" onClick={onImport}>
          <Upload className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" title="Export" onClick={onExport}>
          <Download className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" title="Settings" onClick={onSettings}>
          <Settings className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
