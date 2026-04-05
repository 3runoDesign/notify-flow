"use client";

import { cn } from "@/lib/utils";
import { Terminal, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";

export type LogType = "info" | "success" | "error" | "section";

export interface LogEntry {
  type: LogType;
  message: string;
}

interface ResponseTerminalProps {
  logs: LogEntry[];
  onClear: () => void;
}

const styles: Record<LogType, string> = {
  info: "text-sky-400",
  success: "text-emerald-400",
  error: "text-red-400",
  section: "text-amber-300/80 whitespace-pre font-mono text-xs leading-snug",
};

const prefix: Record<LogType, string> = {
  info: "›",
  success: "✓",
  error: "✗",
  section: " ",
};

const ResponseTerminal = ({ logs, onClear }: ResponseTerminalProps) => {
  const t = useTranslations("terminal");

  return (
    <div className="rounded-xl overflow-hidden border border-border">
      {/* Title bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-muted/50 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="w-3 h-3 rounded-full bg-destructive/70" />
            <span className="w-3 h-3 rounded-full bg-yellow-500/70" />
            <span className="w-3 h-3 rounded-full bg-green-500/70" />
          </div>
          <div className="flex items-center gap-1.5 ml-2">
            <Terminal className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-xs text-muted-foreground font-medium">
              {t("title")}
            </span>
          </div>
        </div>

        {logs.length > 0 && (
          <button
            onClick={onClear}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <Trash2 className="w-3 h-3" />
            {t("clear")}
          </button>
        )}
      </div>

      {/* Log output */}
      <div className="terminal-block p-4 min-h-[180px] max-h-[320px] overflow-y-auto leading-relaxed">
        {logs.length === 0 ? (
          <span className="text-muted-foreground text-xs">
            $ {t("waiting")}
            <span className="animate-pulse ml-0.5">▌</span>
          </span>
        ) : (
          logs.map((log, i) => (
            <div
              key={i}
              className={cn(
                "mb-1 flex gap-2 text-sm",
                styles[log.type],
                log.type === "section" && "mt-0.5 mb-2 pl-4 border-l border-border/40",
              )}
            >
              <span className="shrink-0 opacity-60 select-none">
                {prefix[log.type]}
              </span>
              <span>{log.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ResponseTerminal;
