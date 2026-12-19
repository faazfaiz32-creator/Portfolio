import React from "react";
import {
  Box,
  Braces,
  Cloud,
  Code2,
  Container,
  Cpu,
  Database,
  FileCode2,
  GitBranch,
  Globe,
  Layers,
  Lock,
  Server,
  Terminal,
  Wrench,
} from "lucide-react";

export const SKILL_ICON_MAP = {
  code: Code2,
  braces: Braces,
  filecode: FileCode2,
  database: Database,
  server: Server,
  container: Container,
  box: Box,
  cloud: Cloud,
  terminal: Terminal,
  globe: Globe,
  layers: Layers,
  cpu: Cpu,
  git: GitBranch,
  lock: Lock,
  wrench: Wrench,
};

export const SKILL_ICON_OPTIONS = [
  { value: "", label: "None" },
  { value: "code", label: "Code" },
  { value: "braces", label: "Braces / JS" },
  { value: "filecode", label: "Markup / CSS" },
  { value: "server", label: "Server / Backend" },
  { value: "database", label: "Database" },
  { value: "container", label: "Container / Docker" },
  { value: "cloud", label: "Cloud" },
  { value: "terminal", label: "Terminal / CLI" },
  { value: "globe", label: "Web / API" },
  { value: "layers", label: "Architecture / Stack" },
  { value: "git", label: "Git / VCS" },
  { value: "lock", label: "Security / Auth" },
  { value: "cpu", label: "Systems / Compute" },
  { value: "wrench", label: "Tooling" },
];

export default function SkillIcon({ name, size = 16 }) {
  if (!name) return null;
  const Icon = SKILL_ICON_MAP[name.toLowerCase()];
  if (!Icon) return null;
  return <Icon size={size} aria-hidden="true" style={{ color: "var(--accent)", flexShrink: 0 }} />;
}
