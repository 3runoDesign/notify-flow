"use client";

import { cn } from "@/lib/utils";

type Provider = "firebase" | "expo";

interface ProviderToggleProps {
  value: Provider;
  onChange: (value: Provider) => void;
}

const ProviderToggle = ({ value, onChange }: ProviderToggleProps) => {
  return (
    <div className="flex rounded-lg bg-muted p-1 gap-1">
      <button
        type="button"
        onClick={() => onChange("firebase")}
        className={cn(
          "flex-1 px-4 py-2.5 rounded-md text-sm font-medium transition-all duration-200",
          value === "firebase"
            ? "bg-card text-foreground shadow-sm"
            : "text-muted-foreground hover:text-foreground",
        )}
      >
        🔥 Firebase (FCM)
      </button>
      <button
        type="button"
        onClick={() => onChange("expo")}
        className={cn(
          "flex-1 px-4 py-2.5 rounded-md text-sm font-medium transition-all duration-200",
          value === "expo"
            ? "bg-card text-foreground shadow-sm"
            : "text-muted-foreground hover:text-foreground",
        )}
      >
        📱 Expo Push
      </button>
    </div>
  );
};

export default ProviderToggle;
