"use client";

import { useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useEditorStore } from "@/store/editor-store";
import { GradientBackground } from "./gradient-background";
import { WorkflowDiagram } from "./workflow-diagram";
import { TextOverlay } from "./text-overlay";
import { GlassOverlay } from "./glass-overlay";
import { cn } from "@/lib/utils";
import type { Layer, TextLayer, WorkflowLayer, OverlayLayer, VideoLayer, ImageLayer, ShapeLayer } from "@/types/editor";

interface CanvasProps {
  className?: string;
  onEditLayer?: (layerId: string) => void;
}

export function Canvas({ className, onEditLayer }: CanvasProps) {
  const { project, editorState, selectLayer, updateLayer } = useEditorStore();
  const canvasRef = useRef<HTMLDivElement>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });
  const [editingLayerId, setEditingLayerId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState("");
  const [dragging, setDragging] = useState<{ layerId: string; startX: number; startY: number; layerX: number; layerY: number } | null>(null);

  // Calculate canvas size to fit container while maintaining aspect ratio
  useEffect(() => {
    const updateSize = () => {
      if (!canvasRef.current?.parentElement) return;

      const container = canvasRef.current.parentElement;
      const containerWidth = container.clientWidth - 48; // padding
      const containerHeight = container.clientHeight - 48;

      const aspectRatio = project.width / project.height;
      let width = containerWidth;
      let height = width / aspectRatio;

      if (height > containerHeight) {
        height = containerHeight;
        width = height * aspectRatio;
      }

      // Apply zoom
      width *= editorState.zoom;
      height *= editorState.zoom;

      setCanvasSize({ width, height });
    };

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, [project.width, project.height, editorState.zoom]);

  // Scale factor for positioning elements
  const scale = canvasSize.width / project.width;

  // Handle drag
  useEffect(() => {
    if (!dragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = (e.clientX - dragging.startX) / scale;
      const deltaY = (e.clientY - dragging.startY) / scale;
      updateLayer(dragging.layerId, {
        position: {
          x: Math.max(0, dragging.layerX + deltaX),
          y: Math.max(0, dragging.layerY + deltaY),
        },
      });
    };

    const handleMouseUp = () => {
      setDragging(null);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [dragging, scale, updateLayer]);

  const renderLayer = (layer: Layer) => {
    const isSelected = editorState.selectedLayerId === layer.id;
    const isVisible =
      project.currentTime >= layer.startTime &&
      project.currentTime <= layer.endTime;

    if (!layer.visible || !isVisible) return null;

    const handleDoubleClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (layer.type === "text") {
        setEditingLayerId(layer.id);
        setEditingContent((layer as TextLayer).content);
      }
    };

    const handleMouseDown = (e: React.MouseEvent) => {
      if (layer.locked || editingLayerId === layer.id) return;
      e.stopPropagation();
      selectLayer(layer.id);
      setDragging({
        layerId: layer.id,
        startX: e.clientX,
        startY: e.clientY,
        layerX: layer.position.x,
        layerY: layer.position.y,
      });
    };

    const commonProps = {
      key: layer.id,
      onClick: (e: React.MouseEvent) => {
        e.stopPropagation();
        selectLayer(layer.id);
      },
      onDoubleClick: handleDoubleClick,
      onMouseDown: handleMouseDown,
      className: cn(
        "absolute transition-shadow select-none",
        isSelected && "ring-2 ring-primary-500 ring-offset-2 ring-offset-transparent",
        layer.locked ? "cursor-not-allowed" : "cursor-move"
      ),
      style: {
        left: layer.position.x * scale,
        top: layer.position.y * scale,
        width: layer.size.width * scale,
        height: layer.size.height * scale,
        opacity: layer.opacity,
        transform: `rotate(${layer.rotation}deg)`,
      },
    };

    switch (layer.type) {
      case "text":
        const textLayer = layer as TextLayer;
        const isEditing = editingLayerId === layer.id;

        return (
          <div {...commonProps}>
            {isEditing ? (
              <textarea
                autoFocus
                className="w-full h-full bg-transparent border-none outline-none resize-none text-white"
                style={{
                  fontSize: textLayer.fontSize * scale,
                  fontWeight: textLayer.fontWeight,
                  textAlign: textLayer.textAlign,
                  color: textLayer.color,
                }}
                value={editingContent}
                onChange={(e) => setEditingContent(e.target.value)}
                onBlur={() => {
                  updateLayer(layer.id, { content: editingContent });
                  setEditingLayerId(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setEditingLayerId(null);
                  } else if (e.key === "Enter" && !e.shiftKey) {
                    updateLayer(layer.id, { content: editingContent });
                    setEditingLayerId(null);
                  }
                }}
              />
            ) : (
              <TextOverlay
                layer={textLayer}
                currentTime={project.currentTime}
                className="w-full h-full"
              />
            )}
          </div>
        );

      case "workflow":
        const workflowLayer = layer as WorkflowLayer;
        return (
          <div {...commonProps}>
            <WorkflowDiagram
              nodes={workflowLayer.nodes.map((node) => ({
                ...node,
                position: {
                  x: node.position.x * scale,
                  y: node.position.y * scale,
                },
              }))}
              connections={workflowLayer.connections}
              style={workflowLayer.style}
              currentTime={project.currentTime - layer.startTime}
              className="w-full h-full"
            />
          </div>
        );

      case "overlay":
        return (
          <div {...commonProps}>
            <GlassOverlay
              layer={layer as OverlayLayer}
              className="w-full h-full"
            />
          </div>
        );

      case "video":
        const videoLayer = layer as VideoLayer;
        return (
          <div {...commonProps}>
            <video
              src={videoLayer.src}
              className="w-full h-full object-cover"
              muted
            />
          </div>
        );

      case "image":
        const imageLayer = layer as ImageLayer;
        return (
          <div {...commonProps}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageLayer.src}
              alt={layer.name}
              className="w-full h-full object-cover"
              style={{ borderRadius: imageLayer.borderRadius * scale }}
            />
          </div>
        );

      case "shape":
        const shapeLayer = layer as ShapeLayer;
        return (
          <div
            {...commonProps}
            style={{
              ...commonProps.style,
              background: shapeLayer.fill,
              border: `${shapeLayer.strokeWidth}px solid ${shapeLayer.stroke}`,
              borderRadius:
                shapeLayer.shape === "circle"
                  ? "50%"
                  : shapeLayer.borderRadius * scale,
            }}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div
      className={cn(
        "flex-1 flex items-center justify-center p-6 bg-neutral-950/50 overflow-hidden",
        className
      )}
    >
      {/* Canvas Container */}
      <motion.div
        ref={canvasRef}
        className="video-canvas rounded-lg shadow-2xl overflow-hidden"
        style={{
          width: canvasSize.width,
          height: canvasSize.height,
        }}
        onClick={() => selectLayer(null)}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        {/* Background */}
        {project.mode === "gradient" && project.gradient && (
          <GradientBackground
            gradient={project.gradient}
            className="absolute inset-0"
          />
        )}

        {project.mode !== "gradient" && (
          <div
            className="absolute inset-0"
            style={{ background: project.backgroundColor }}
          />
        )}

        {/* Grid overlay (when enabled) */}
        {editorState.showGrid && (
          <div
            className="absolute inset-0 pointer-events-none opacity-20"
            style={{
              backgroundImage: `
                linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
              `,
              backgroundSize: `${editorState.gridSize * scale}px ${editorState.gridSize * scale}px`,
            }}
          />
        )}

        {/* Layers */}
        <div className="absolute inset-0">
          {project.layers.map(renderLayer)}
        </div>

        {/* Empty state hint */}
        {project.layers.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center">
              <div className="text-white/30 text-lg font-medium mb-2">
                Your canvas is empty
              </div>
              <div className="text-white/20 text-sm">
                Use the sidebar to add workflows, text, and popups
              </div>
            </div>
          </div>
        )}

        {/* Selection hint */}
        {project.layers.length > 0 && !editorState.selectedLayerId && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-none">
            <div className="px-4 py-2 bg-black/60 rounded-full text-white/60 text-sm">
              Click an element to select, drag to move, double-click text to edit
            </div>
          </div>
        )}

        {/* Safe zone guides */}
        <div className="absolute inset-[5%] border border-dashed border-white/10 pointer-events-none opacity-0 hover:opacity-100 transition-opacity" />
      </motion.div>
    </div>
  );
}

// Preview mode canvas (for export/fullscreen preview)
export function PreviewCanvas({ className }: { className?: string }) {
  const { project } = useEditorStore();

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-black",
        className
      )}
      style={{
        aspectRatio: `${project.width} / ${project.height}`,
      }}
    >
      {project.mode === "gradient" && project.gradient && (
        <GradientBackground
          gradient={project.gradient}
          className="absolute inset-0"
        />
      )}

      {project.layers.map((layer) => {
        if (!layer.visible) return null;
        const isVisible =
          project.currentTime >= layer.startTime &&
          project.currentTime <= layer.endTime;
        if (!isVisible) return null;

        // Render layers without selection UI
        if (layer.type === "text") {
          return (
            <TextOverlay
              key={layer.id}
              layer={layer as TextLayer}
              currentTime={project.currentTime}
            />
          );
        }

        if (layer.type === "workflow") {
          const workflowLayer = layer as WorkflowLayer;
          return (
            <div
              key={layer.id}
              className="absolute"
              style={{
                left: layer.position.x,
                top: layer.position.y,
                width: layer.size.width,
                height: layer.size.height,
              }}
            >
              <WorkflowDiagram
                nodes={workflowLayer.nodes}
                connections={workflowLayer.connections}
                style={workflowLayer.style}
                currentTime={project.currentTime - layer.startTime}
              />
            </div>
          );
        }

        return null;
      })}
    </div>
  );
}
