"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  FileText,
  Users,
  Target,
  Zap,
  CheckCircle,
  ArrowRight,
} from "lucide-react";
import type { WorkflowNode, WorkflowConnection, WorkflowStyle } from "@/types/editor";
import { cn } from "@/lib/utils";

interface WorkflowDiagramProps {
  nodes: WorkflowNode[];
  connections: WorkflowConnection[];
  style?: WorkflowStyle;
  currentTime?: number;
  animated?: boolean;
  collapsing?: boolean;
  className?: string;
}

const iconMap: Record<string, typeof Sparkles> = {
  ai: Sparkles,
  content: FileText,
  audience: Users,
  target: Target,
  action: Zap,
  success: CheckCircle,
  arrow: ArrowRight,
  // Brand icons will use first letter as fallback
  adobe: FileText,
  figma: Target,
  salesforce: Users,
  contentful: FileText,
};

export function WorkflowDiagram({
  nodes,
  connections,
  style,
  currentTime = 0,
  animated = true,
  collapsing = false,
  className,
}: WorkflowDiagramProps) {
  const [visibleNodes, setVisibleNodes] = useState<Set<string>>(new Set());
  const [visibleConnections, setVisibleConnections] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!animated) {
      setVisibleNodes(new Set(nodes.map((n) => n.id)));
      setVisibleConnections(new Set(connections.map((c) => c.id)));
      return;
    }

    // Progressive reveal based on entrance delays
    const newVisibleNodes = new Set<string>();
    const newVisibleConnections = new Set<string>();

    nodes.forEach((node) => {
      if (currentTime >= node.entranceDelay) {
        if (!collapsing || !node.collapsed) {
          newVisibleNodes.add(node.id);
        }
      }
    });

    connections.forEach((conn) => {
      const fromNode = nodes.find((n) => n.id === conn.from);
      const toNode = nodes.find((n) => n.id === conn.to);
      if (
        fromNode &&
        toNode &&
        currentTime >= Math.max(fromNode.entranceDelay, toNode.entranceDelay) + 0.3
      ) {
        if (!collapsing || (!fromNode.collapsed && !toNode.collapsed)) {
          newVisibleConnections.add(conn.id);
        }
      }
    });

    setVisibleNodes(newVisibleNodes);
    setVisibleConnections(newVisibleConnections);
  }, [nodes, connections, currentTime, animated, collapsing]);

  const defaultStyle: WorkflowStyle = {
    nodeBackground: "rgba(255, 255, 255, 0.05)",
    nodeBorder: "rgba(255, 255, 255, 0.1)",
    nodeTextColor: "#ffffff",
    connectionColor: "#7c3aed",
    animated: true,
    ...style,
  };

  return (
    <div className={cn("relative w-full h-full", className)}>
      {/* SVG for connections */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none">
        <defs>
          <linearGradient id="gradient-connector" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7c3aed" />
            <stop offset="50%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
        </defs>
        <AnimatePresence>
          {connections.map((conn) => {
            if (!visibleConnections.has(conn.id)) return null;

            const fromNode = nodes.find((n) => n.id === conn.from);
            const toNode = nodes.find((n) => n.id === conn.to);
            if (!fromNode || !toNode) return null;

            const fromX = fromNode.position.x + (fromNode.size?.width || 150) / 2;
            const fromY = fromNode.position.y + (fromNode.size?.height || 50);
            const toX = toNode.position.x + (toNode.size?.width || 150) / 2;
            const toY = toNode.position.y;

            // Calculate control points for curved path
            const midY = (fromY + toY) / 2;
            const path = `M ${fromX} ${fromY} C ${fromX} ${midY}, ${toX} ${midY}, ${toX} ${toY}`;

            return (
              <motion.path
                key={conn.id}
                d={path}
                stroke="url(#gradient-connector)"
                strokeWidth={conn.style?.strokeWidth || 2}
                fill="none"
                strokeDasharray={conn.animated ? "8 4" : "none"}
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                exit={{ pathLength: 0, opacity: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className={conn.animated ? "animate-dash-flow" : ""}
              />
            );
          })}
        </AnimatePresence>
      </svg>

      {/* Nodes */}
      <AnimatePresence>
        {nodes.map((node) => {
          if (!visibleNodes.has(node.id)) return null;

          const Icon = iconMap[node.icon || "action"] || Zap;

          return (
            <motion.div
              key={node.id}
              className="absolute workflow-node"
              style={{
                left: node.position.x,
                top: node.position.y,
                width: node.size?.width || "auto",
                minWidth: 120,
                background: node.style?.background || defaultStyle.nodeBackground,
                borderColor: node.style?.borderColor || defaultStyle.nodeBorder,
                color: node.style?.textColor || defaultStyle.nodeTextColor,
              }}
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: -20 }}
              transition={{
                duration: 0.4,
                ease: [0.4, 0, 0.2, 1],
              }}
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-gradient-to-r from-primary-700/30 to-secondary-600/30">
                  <Icon className="w-4 h-4 text-primary-400" />
                </div>
                <span className="text-sm font-medium whitespace-nowrap">
                  {node.label}
                </span>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

// Preset workflow templates
export const workflowPresets = {
  // Gradial integrations with enterprise tools
  gradialIntegrations: {
    nodes: [
      {
        id: "gradial",
        label: "Gradial AI",
        icon: "ai",
        position: { x: 250, y: 50 },
        entranceDelay: 0,
        size: { width: 160, height: 50 },
        style: {
          background: "linear-gradient(135deg, rgba(124, 58, 237, 0.3), rgba(59, 130, 246, 0.3))",
          borderColor: "rgba(124, 58, 237, 0.5)",
        },
      },
      {
        id: "adobe",
        label: "Adobe Creative Cloud",
        icon: "content",
        position: { x: 50, y: 180 },
        entranceDelay: 0.5,
        size: { width: 180, height: 50 },
      },
      {
        id: "figma",
        label: "Figma",
        icon: "target",
        position: { x: 250, y: 180 },
        entranceDelay: 0.7,
        size: { width: 120, height: 50 },
      },
      {
        id: "contentful",
        label: "Contentful CMS",
        icon: "content",
        position: { x: 400, y: 180 },
        entranceDelay: 0.9,
        size: { width: 150, height: 50 },
      },
      {
        id: "salesforce",
        label: "Salesforce",
        icon: "audience",
        position: { x: 200, y: 300 },
        entranceDelay: 1.2,
        size: { width: 140, height: 50 },
      },
      {
        id: "output",
        label: "Unified Marketing",
        icon: "success",
        position: { x: 200, y: 400 },
        entranceDelay: 1.6,
        size: { width: 160, height: 50 },
        style: {
          background: "linear-gradient(135deg, rgba(34, 197, 94, 0.2), rgba(6, 182, 212, 0.2))",
          borderColor: "rgba(34, 197, 94, 0.4)",
        },
      },
    ],
    connections: [
      { id: "c1", from: "gradial", to: "adobe", animated: true },
      { id: "c2", from: "gradial", to: "figma", animated: true },
      { id: "c3", from: "gradial", to: "contentful", animated: true },
      { id: "c4", from: "adobe", to: "salesforce", animated: true },
      { id: "c5", from: "figma", to: "salesforce", animated: true },
      { id: "c6", from: "contentful", to: "salesforce", animated: true },
      { id: "c7", from: "salesforce", to: "output", animated: true },
    ],
  },
  marketingFunnel: {
    nodes: [
      {
        id: "1",
        label: "AI Content Generation",
        icon: "ai",
        position: { x: 100, y: 50 },
        entranceDelay: 0,
      },
      {
        id: "2",
        label: "Audience Targeting",
        icon: "audience",
        position: { x: 100, y: 150 },
        entranceDelay: 0.5,
      },
      {
        id: "3",
        label: "Multi-Channel Distribution",
        icon: "action",
        position: { x: 100, y: 250 },
        entranceDelay: 1,
      },
      {
        id: "4",
        label: "Analytics & Optimization",
        icon: "target",
        position: { x: 100, y: 350 },
        entranceDelay: 1.5,
      },
    ],
    connections: [
      { id: "c1", from: "1", to: "2", animated: true },
      { id: "c2", from: "2", to: "3", animated: true },
      { id: "c3", from: "3", to: "4", animated: true },
    ],
  },
  contentPipeline: {
    nodes: [
      {
        id: "1",
        label: "Brand Guidelines",
        icon: "content",
        position: { x: 50, y: 100 },
        entranceDelay: 0,
      },
      {
        id: "2",
        label: "AI Writing",
        icon: "ai",
        position: { x: 250, y: 50 },
        entranceDelay: 0.3,
      },
      {
        id: "3",
        label: "Visual Generation",
        icon: "ai",
        position: { x: 250, y: 150 },
        entranceDelay: 0.6,
      },
      {
        id: "4",
        label: "Review & Approve",
        icon: "success",
        position: { x: 450, y: 100 },
        entranceDelay: 1,
      },
    ],
    connections: [
      { id: "c1", from: "1", to: "2", animated: true },
      { id: "c2", from: "1", to: "3", animated: true },
      { id: "c3", from: "2", to: "4", animated: true },
      { id: "c4", from: "3", to: "4", animated: true },
    ],
  },
  collapsingWorkflow: {
    nodes: [
      {
        id: "1",
        label: "Manual Research",
        icon: "content",
        position: { x: 50, y: 50 },
        entranceDelay: 0,
        collapsed: true,
      },
      {
        id: "2",
        label: "Write Draft",
        icon: "content",
        position: { x: 50, y: 120 },
        entranceDelay: 0.2,
        collapsed: true,
      },
      {
        id: "3",
        label: "Design Graphics",
        icon: "content",
        position: { x: 50, y: 190 },
        entranceDelay: 0.4,
        collapsed: true,
      },
      {
        id: "4",
        label: "Review Cycle",
        icon: "content",
        position: { x: 50, y: 260 },
        entranceDelay: 0.6,
        collapsed: true,
      },
      {
        id: "5",
        label: "Schedule Posts",
        icon: "content",
        position: { x: 50, y: 330 },
        entranceDelay: 0.8,
        collapsed: true,
      },
      {
        id: "6",
        label: "Gradial AI",
        icon: "ai",
        position: { x: 300, y: 180 },
        entranceDelay: 2,
      },
    ],
    connections: [
      { id: "c1", from: "1", to: "2", animated: true },
      { id: "c2", from: "2", to: "3", animated: true },
      { id: "c3", from: "3", to: "4", animated: true },
      { id: "c4", from: "4", to: "5", animated: true },
    ],
  },
};
