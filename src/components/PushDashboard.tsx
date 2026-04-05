"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import {
  Bell,
  CheckCircle2,
  FileJson,
  Key,
  Loader2,
  Plus,
  Send,
  Trash2,
  XCircle,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import LocaleSwitcher from "./LocaleSwitcher";
import PayloadEditor from "./PayloadEditor";
import ProviderToggle from "./ProviderToggle";
import ResponseTerminal, { type LogEntry } from "./ResponseTerminal";

const SA_REQUIRED_FIELDS = [
  "project_id",
  "private_key",
  "client_email",
] as const;

const EXPO_TOKEN_RE = /^ExponentPushToken\[.+\]$/;

function isValidExpoToken(token: string) {
  return EXPO_TOKEN_RE.test(token.trim());
}

const DEFAULT_PAYLOAD = JSON.stringify({}, null, 2);

interface DeviceToken {
  id: string;
  label: string;
  token: string;
  selected: boolean;
}

const PushDashboard = () => {
  const [provider, setProvider] = useState<"firebase" | "expo">("firebase");
  const [serviceAccount, setServiceAccount] = useState("");
  const [deviceTokens, setDeviceTokens] = useState<DeviceToken[]>([
    { id: "1", label: "", token: "", selected: true },
  ]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [payload, setPayload] = useState(DEFAULT_PAYLOAD);
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);

  const t = useTranslations("dashboard");

  const isMulti = deviceTokens.length > 1;

  const serviceAccountValidation = (() => {
    if (!serviceAccount.trim()) return null;
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(serviceAccount);
    } catch {
      return { valid: false, error: t("setup.serviceAccountInvalidJson") };
    }
    if (parsed.type !== "service_account") {
      return { valid: false, error: t("setup.serviceAccountInvalidType") };
    }
    const missing = SA_REQUIRED_FIELDS.filter((f) => !parsed[f]);
    if (missing.length > 0) {
      return {
        valid: false,
        error: t("setup.serviceAccountMissingFields", {
          fields: missing.join(", "),
        }),
      };
    }
    return { valid: true };
  })();

  const addToken = () => {
    setDeviceTokens((prev) => [
      ...prev,
      { id: Date.now().toString(), label: "", token: "", selected: true },
    ]);
  };

  const removeToken = (id: string) => {
    setDeviceTokens((prev) => prev.filter((dt) => dt.id !== id));
  };

  const updateToken = (
    id: string,
    field: keyof Omit<DeviceToken, "id">,
    value: string | boolean,
  ) => {
    setDeviceTokens((prev) =>
      prev.map((dt) => (dt.id === id ? { ...dt, [field]: value } : dt)),
    );
  };

  const handleSend = async () => {
    const targets = isMulti
      ? deviceTokens.filter((dt) => dt.selected && dt.token.trim())
      : deviceTokens.filter((dt) => dt.token.trim());

    if (targets.length === 0) return;

    setLoading(true);

    const addLog = (...entries: LogEntry[]) =>
      setLogs((prev) => [...prev, ...entries]);

    for (const dt of targets) {
      const label = dt.label.trim() || dt.token.slice(0, 12) + "...";
      addLog({ type: "info", message: t("logs.sendingTo", { label }) });
    }

    let payloadData: Record<string, string> = {};
    try {
      payloadData = JSON.parse(payload);
    } catch {}

    try {
      const res = await fetch("/api/push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          tokens: targets.map(({ label, token }) => ({ label, token })),
          title,
          body,
          payload: payloadData,
          serviceAccount: provider === "firebase" ? serviceAccount : undefined,
        }),
      });

      if (!res.ok) {
        const { error } = await res.json();
        addLog({ type: "error", message: t("logs.error", { message: error }) });
        return;
      }

      const { results } = await res.json();

      for (const result of results) {
        const label = result.label || result.token.slice(0, 12) + "...";
        if (result.success) {
          addLog(
            { type: "success", message: t("logs.responseReceived") },
            {
              type: "section",
              message: JSON.stringify(
                {
                  messageId: result.messageId,
                  label,
                  token: result.token.slice(0, 16) + "...",
                  timestamp: new Date().toISOString(),
                },
                null,
                2,
              ),
            },
          );
        } else {
          addLog({
            type: "error",
            message: t("logs.error", { message: `${label}: ${result.error}` }),
          });
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      addLog({ type: "error", message: t("logs.error", { message }) });
    } finally {
      setLoading(false);
    }
  };

  const fadeUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
  };

  return (
    <div className="min-h-screen bg-background px-4 py-8 md:py-12">
      <motion.div
        className="max-w-6xl mx-auto mb-8 md:mb-12"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <Bell className="w-5 h-5 text-primary-foreground" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">
              {t("title")}
            </h1>
          </div>
          <LocaleSwitcher />
        </div>
        <p className="text-muted-foreground text-sm md:text-base ml-[52px]">
          {t("description")}
        </p>
      </motion.div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div {...fadeUp} transition={{ duration: 0.5, delay: 0.1 }}>
          <Card className="glass-card shadow-lg border-border/50 h-full">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">
                {t("setup.title")}
              </CardTitle>
              <CardDescription>{t("setup.description")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label className="text-sm font-medium">
                  {t("setup.provider")}
                </Label>
                <ProviderToggle value={provider} onChange={setProvider} />
              </div>

              {provider === "firebase" && (
                <motion.div
                  className="space-y-2"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <Label className="text-sm font-medium">
                    {t("setup.serviceAccountKey")}
                  </Label>
                  <Textarea
                    value={serviceAccount}
                    onChange={(e) => setServiceAccount(e.target.value)}
                    placeholder='{ "type": "service_account", ... }'
                    className={cn(
                      "code-block min-h-[120px] text-xs resize-none placeholder:text-muted-foreground/40 focus:ring-2",
                      serviceAccountValidation === null
                        ? "border-border/50 focus:ring-primary/30"
                        : serviceAccountValidation.valid
                          ? "border-emerald-500/60 focus:ring-emerald-500/30"
                          : "border-red-500/60 focus:ring-red-500/30",
                    )}
                  />
                  {serviceAccountValidation ? (
                    <div
                      className={cn(
                        "flex items-center gap-1.5 text-xs",
                        serviceAccountValidation.valid
                          ? "text-emerald-500"
                          : "text-red-500",
                      )}
                    >
                      {serviceAccountValidation.valid ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          {t("setup.serviceAccountValid")}
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5 shrink-0" />
                          {serviceAccountValidation.error}
                        </>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      {t("setup.serviceAccountKeyHint")}
                    </p>
                  )}
                </motion.div>
              )}

              <div className="space-y-2">
                <Label className="text-sm font-medium">
                  {t("setup.deviceToken")}
                </Label>
                <div className="space-y-2">
                  {deviceTokens.map((dt) => (
                    <div key={dt.id} className="flex items-center gap-2">
                      {isMulti && (
                        <Checkbox
                          checked={dt.selected}
                          onCheckedChange={(checked: boolean) =>
                            updateToken(dt.id, "selected", checked)
                          }
                        />
                      )}
                      {isMulti && (
                        <Select
                          value={dt.label}
                          onValueChange={(value) =>
                            updateToken(dt.id, "label", value)
                          }
                        >
                          <SelectTrigger className="w-28 shrink-0 bg-card border-border/50 text-sm focus:ring-2 focus:ring-primary/30">
                            <SelectValue
                              placeholder={t("setup.tokenLabelPlaceholder")}
                            />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ios">
                              {t("setup.tokenLabelIos")}
                            </SelectItem>
                            <SelectItem value="android">
                              {t("setup.tokenLabelAndroid")}
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                      <div className="relative flex-1">
                        <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          value={dt.token}
                          onChange={(e) =>
                            updateToken(dt.id, "token", e.target.value)
                          }
                          placeholder={
                            provider === "firebase"
                              ? t("setup.deviceTokenPlaceholderFcm")
                              : t("setup.deviceTokenPlaceholderExpo")
                          }
                          className={cn(
                            "pl-10 bg-card focus:ring-2",
                            provider === "expo" && dt.token.trim()
                              ? isValidExpoToken(dt.token)
                                ? "border-emerald-500/60 focus:ring-emerald-500/30 pr-9"
                                : "border-red-500/60 focus:ring-red-500/30 pr-9"
                              : "border-border/50 focus:ring-primary/30",
                          )}
                        />
                        {provider === "expo" && dt.token.trim() && (
                          <span className="absolute right-3 top-1/2 -translate-y-1/2">
                            {isValidExpoToken(dt.token) ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                            ) : (
                              <XCircle className="w-4 h-4 text-red-500" />
                            )}
                          </span>
                        )}
                      </div>
                      {isMulti && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeToken(dt.id)}
                          className="shrink-0 h-9 w-9 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addToken}
                  className="w-full border-dashed border-border/60 text-muted-foreground hover:text-foreground"
                >
                  <Plus className="w-4 h-4 mr-1.5" />
                  {t("setup.addToken")}
                </Button>
                {provider === "expo" &&
                  deviceTokens.some(
                    (dt) => dt.token.trim() && !isValidExpoToken(dt.token),
                  ) && (
                    <div className="flex items-center gap-1.5 text-xs text-red-500">
                      <XCircle className="w-3.5 h-3.5 shrink-0" />
                      {t("setup.deviceTokenInvalidExpo")}
                    </div>
                  )}
                <p className="text-xs text-muted-foreground">
                  {isMulti
                    ? t("setup.deviceTokenMultiHint")
                    : t("setup.deviceTokenHint")}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">
                    {t("setup.notificationTitle")}
                  </Label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={t("setup.notificationTitlePlaceholder")}
                    className="bg-card border-border/50 focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium">
                    {t("setup.notificationBody")}
                  </Label>
                  <Input
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder={t("setup.notificationBodyPlaceholder")}
                    className="bg-card border-border/50 focus:ring-2 focus:ring-primary/30"
                  />
                </div>
              </div>

              <Button
                onClick={handleSend}
                disabled={loading}
                className="w-full h-12 text-base font-semibold gradient-primary text-primary-foreground shadow-lg hover:opacity-90 transition-opacity"
                size="lg"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                ) : (
                  <Send className="w-5 h-5 mr-2" />
                )}
                {loading ? t("setup.sending") : t("setup.sendButton")}
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div {...fadeUp} transition={{ duration: 0.5, delay: 0.2 }}>
          <Card className="glass-card shadow-lg border-border/50 h-full">
            <CardHeader>
              <div className="flex items-center gap-2">
                <FileJson className="w-5 h-5 text-primary" />
                <CardTitle className="text-lg font-semibold">
                  {t("payloadResponse.title")}
                </CardTitle>
              </div>
              <CardDescription>
                {t("payloadResponse.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <PayloadEditor payload={payload} onChange={setPayload} />
              <div className="space-y-2">
                <Label className="text-sm font-medium">
                  {t("payloadResponse.responseLabel")}
                </Label>
                <ResponseTerminal logs={logs} onClear={() => setLogs([])} />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default PushDashboard;
