"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  Braces,
  CheckCircle2,
  CircleMinus,
  Plus,
  Trash2,
  WrapText,
  XCircle,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

interface KeyValue {
  key: string;
  value: string;
  isJson: boolean;
}

interface PayloadEditorProps {
  payload: string;
  onChange: (payload: string) => void;
}

function tryParseJson(str: string): { valid: boolean; error?: string } {
  if (!str.trim()) return { valid: false };
  try {
    JSON.parse(str);
    return { valid: true };
  } catch (e) {
    return {
      valid: false,
      error: e instanceof Error ? e.message : "Invalid JSON",
    };
  }
}

const PayloadEditor = ({ payload, onChange }: PayloadEditorProps) => {
  const t = useTranslations("payloadEditor");
  const [mode, setMode] = useState<"simple" | "json">("simple");
  const [pairs, setPairs] = useState<KeyValue[]>(() => {
    try {
      const obj = JSON.parse(payload);
      return Object.entries(obj).map(([key, value]) => {
        const isJson = typeof value !== "string";
        return {
          key,
          value: isJson ? JSON.stringify(value, null, 2) : String(value),
          isJson,
        };
      });
    } catch {
      return [{ key: "", value: "", isJson: false }];
    }
  });

  const [jsonEditor, setJsonEditor] = useState<{
    index: number;
    draft: string;
  } | null>(null);

  const draftValidation = jsonEditor?.draft.trim()
    ? tryParseJson(jsonEditor.draft)
    : null;

  const syncToJson = (updated: KeyValue[]) => {
    const obj: Record<string, unknown> = {};
    updated.forEach(({ key, value, isJson }) => {
      if (!key.trim()) return;
      if (isJson) {
        try {
          obj[key.trim()] = JSON.parse(value);
        } catch {
          obj[key.trim()] = value;
        }
      } else {
        obj[key.trim()] = value;
      }
    });
    onChange(JSON.stringify(obj, null, 2));
  };

  const syncToPairs = (json: string) => {
    try {
      const obj = JSON.parse(json);
      setPairs(
        Object.entries(obj).map(([key, value]) => {
          const isJson = typeof value !== "string";
          return {
            key,
            value: isJson ? JSON.stringify(value, null, 2) : String(value),
            isJson,
          };
        }),
      );
    } catch {}
  };

  const updatePair = (index: number, updates: Partial<KeyValue>) => {
    const updated = pairs.map((p, i) =>
      i === index ? { ...p, ...updates } : p,
    );
    setPairs(updated);
    syncToJson(updated);
  };

  const addPair = () => {
    setPairs((prev) => [...prev, { key: "", value: "", isJson: false }]);
  };

  const removePair = (index: number) => {
    const updated = pairs.filter((_, i) => i !== index);
    const final =
      updated.length === 0 ? [{ key: "", value: "", isJson: false }] : updated;
    setPairs(final);
    syncToJson(final);
  };

  const openJsonEditor = (index: number) => {
    setJsonEditor({ index, draft: pairs[index].value });
  };

  const handleToggleJson = (index: number) => {
    const pair = pairs[index];
    if (pair.isJson) {
      updatePair(index, { isJson: false, value: "" });
    } else {
      updatePair(index, { isJson: true, value: "" });
      setJsonEditor({ index, draft: "" });
    }
  };

  const handleConfirmJson = () => {
    if (!jsonEditor) return;
    updatePair(jsonEditor.index, { value: jsonEditor.draft });
    setJsonEditor(null);
  };

  const handleFormatJson = () => {
    if (!jsonEditor) return;
    try {
      const formatted = JSON.stringify(JSON.parse(jsonEditor.draft), null, 2);
      setJsonEditor((prev) => (prev ? { ...prev, draft: formatted } : null));
    } catch {}
  };

  const handleJsonChange = (json: string) => {
    onChange(json);
    syncToPairs(json);
  };

  const switchMode = (newMode: "simple" | "json") => {
    if (newMode === "simple") syncToPairs(payload);
    setMode(newMode);
  };

  const rawJsonValidation =
    mode === "json" && payload.trim() ? tryParseJson(payload) : null;

  return (
    <>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium">{t("label")}</Label>
          <div className="flex rounded-md bg-muted p-0.5 gap-0.5">
            <button
              type="button"
              onClick={() => switchMode("simple")}
              className={cn(
                "px-3 py-1 rounded text-xs font-medium transition-all",
                mode === "simple"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              Key-Value
            </button>
            <button
              type="button"
              onClick={() => switchMode("json")}
              className={cn(
                "px-3 py-1 rounded text-xs font-medium transition-all",
                mode === "json"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              JSON
            </button>
          </div>
        </div>

        {mode === "simple" ? (
          <div className="space-y-2">
            {pairs.map((pair, i) => (
              <div key={i} className="flex items-center gap-2">
                {/* Key */}
                <Input
                  value={pair.key}
                  onChange={(e) => updatePair(i, { key: e.target.value })}
                  placeholder={t("keyPlaceholder")}
                  className="flex-1 bg-card border-border/50 text-sm focus:ring-2 focus:ring-primary/30"
                />

                {/* Value: string input or JSON preview */}
                {pair.isJson ? (
                  <button
                    type="button"
                    onClick={() => openJsonEditor(i)}
                    className={cn(
                      "flex-1 h-9 px-3 rounded-md border text-left text-sm font-mono truncate transition-colors",
                      pair.value.trim()
                        ? tryParseJson(pair.value).valid
                          ? "border-emerald-500/60 bg-emerald-500/5 text-emerald-400 hover:bg-emerald-500/10"
                          : "border-red-500/60 bg-red-500/5 text-red-400 hover:bg-red-500/10"
                        : "border-border/50 bg-card text-muted-foreground hover:bg-muted",
                    )}
                  >
                    {pair.value.trim()
                      ? pair.value.replace(/\s+/g, " ").slice(0, 20) +
                        (pair.value.replace(/\s+/g, " ").length > 20
                          ? "..."
                          : "")
                      : t("editJsonEmpty")}
                  </button>
                ) : (
                  <Input
                    value={pair.value}
                    onChange={(e) => updatePair(i, { value: e.target.value })}
                    placeholder={t("valuePlaceholder")}
                    className="flex-1 bg-card border-border/50 text-sm focus:ring-2 focus:ring-primary/30"
                  />
                )}

                {/* Toggle JSON mode */}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => handleToggleJson(i)}
                  title={pair.isJson ? t("toggleJsonOff") : t("toggleJsonOn")}
                  className={cn(
                    "shrink-0 h-9 w-9 transition-colors",
                    pair.isJson
                      ? "text-amber-500 hover:text-red-400"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {pair.isJson ? (
                    <CircleMinus className="w-4 h-4" />
                  ) : (
                    <Braces className="w-4 h-4" />
                  )}
                </Button>

                {/* Remove */}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removePair(i)}
                  className="shrink-0 h-9 w-9 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addPair}
              className="w-full border-dashed border-border/60 text-muted-foreground hover:text-foreground"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              {t("addField")}
            </Button>
          </div>
        ) : (
          <div className="space-y-1.5">
            <Textarea
              value={payload}
              onChange={(e) => handleJsonChange(e.target.value)}
              className={cn(
                "code-block min-h-[160px] text-sm resize-none placeholder:text-muted-foreground/40 focus:ring-2",
                rawJsonValidation === null
                  ? "border-border/50 focus:ring-primary/30"
                  : rawJsonValidation.valid
                    ? "border-emerald-500/60 focus:ring-emerald-500/30"
                    : "border-red-500/60 focus:ring-red-500/30",
              )}
            />
            {rawJsonValidation && (
              <div
                className={cn(
                  "flex items-center gap-1.5 text-xs",
                  rawJsonValidation.valid ? "text-emerald-500" : "text-red-500",
                )}
              >
                {rawJsonValidation.valid ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {t("validJson")}
                  </>
                ) : (
                  <>
                    <XCircle className="w-3.5 h-3.5" />
                    {rawJsonValidation.error ?? t("invalidJson")}
                  </>
                )}
              </div>
            )}
          </div>
        )}

        <p className="text-xs text-muted-foreground">{t("hint")}</p>
      </div>

      {/* JSON Editor Modal */}
      <Dialog
        open={jsonEditor !== null}
        onOpenChange={(open) => !open && setJsonEditor(null)}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("editJsonTitle")}</DialogTitle>
          </DialogHeader>

          <div className="space-y-2">
            <Textarea
              value={jsonEditor?.draft ?? ""}
              onChange={(e) =>
                setJsonEditor((prev) =>
                  prev ? { ...prev, draft: e.target.value } : null,
                )
              }
              rows={10}
              autoFocus
              placeholder={t("valuePlaceholderJson")}
              className={cn(
                "code-block text-sm resize-none focus:ring-2",
                draftValidation === null
                  ? "border-border/50 focus:ring-primary/30"
                  : draftValidation.valid
                    ? "border-emerald-500/60 focus:ring-emerald-500/30"
                    : "border-red-500/60 focus:ring-red-500/30",
              )}
            />

            {draftValidation && (
              <div
                className={cn(
                  "flex items-center gap-1.5 text-xs",
                  draftValidation.valid ? "text-emerald-500" : "text-red-500",
                )}
              >
                {draftValidation.valid ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {t("validJson")}
                  </>
                ) : (
                  <>
                    <XCircle className="w-3.5 h-3.5" />
                    {draftValidation.error ?? t("invalidJson")}
                  </>
                )}
              </div>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleFormatJson}
              disabled={!draftValidation?.valid}
              className="mr-auto text-muted-foreground hover:text-foreground"
            >
              <WrapText className="w-4 h-4 mr-1.5" />
              {t("editJsonFormat")}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setJsonEditor(null)}
            >
              {t("editJsonCancel")}
            </Button>
            <Button
              type="button"
              onClick={handleConfirmJson}
              disabled={!!jsonEditor?.draft.trim() && !draftValidation?.valid}
            >
              {t("editJsonConfirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default PayloadEditor;
