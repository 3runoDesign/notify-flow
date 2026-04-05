"use client";

import { Bell } from "lucide-react";
import { useState } from "react";

export interface NotificationPreviewProps {
  title: string;
  body: string;
  imageUrl?: string;
}

const APP_NAME = "NotifyFlow";

function useFormattedTime() {
  return new Intl.DateTimeFormat([], {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());
}

function PreviewImage({
  src,
  className,
}: {
  src: string;
  className?: string;
}) {
  const [error, setError] = useState(false);
  if (error) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" onError={() => setError(true)} className={className} />;
}

function IOSNotification({ title, body, imageUrl }: NotificationPreviewProps) {
  const time = useFormattedTime();

  return (
    <div className="bg-white/75 dark:bg-zinc-800/80 backdrop-blur-2xl rounded-[20px] overflow-hidden shadow-2xl border border-white/30 dark:border-white/10 w-full">
      {/* Header */}
      <div className="flex items-center gap-1.5 px-3 pt-3 pb-1.5">
        <div className="w-[18px] h-[18px] rounded-[5px] bg-indigo-500 flex items-center justify-center shrink-0">
          <Bell className="w-2.5 h-2.5 text-white" />
        </div>
        <span className="text-[11px] font-semibold text-black/50 dark:text-white/50 uppercase tracking-widest flex-1 truncate">
          {APP_NAME}
        </span>
        <span className="text-[11px] text-black/40 dark:text-white/40 shrink-0">
          {time}
        </span>
      </div>

      {/* Title + body + thumbnail */}
      <div className="flex items-start gap-2.5 px-3 pb-3">
        <div className="flex-1 min-w-0">
          <p className="text-[15px] font-semibold text-black dark:text-white leading-snug line-clamp-1">
            {title || (
              <span className="text-black/25 dark:text-white/25">Notification title</span>
            )}
          </p>
          <p className="text-[15px] text-black/65 dark:text-white/65 leading-snug line-clamp-2 mt-0.5">
            {body || (
              <span className="text-black/20 dark:text-white/20">Notification body</span>
            )}
          </p>
        </div>
        {imageUrl && (
          <PreviewImage
            src={imageUrl}
            className="w-[54px] h-[54px] rounded-[10px] object-cover shrink-0"
          />
        )}
      </div>

      {/* Expanded image */}
      {imageUrl && (
        <PreviewImage src={imageUrl} className="w-full aspect-video object-cover" />
      )}
    </div>
  );
}

function AndroidNotification({
  title,
  body,
  imageUrl,
}: NotificationPreviewProps) {
  const time = useFormattedTime();

  return (
    <div className="bg-[#1e1e2e] rounded-2xl overflow-hidden shadow-2xl w-full">
      {/* Notification row */}
      <div className="flex items-center gap-2 px-3 pt-2.5 pb-1">
        <div className="w-4 h-4 rounded-sm bg-indigo-500 flex items-center justify-center shrink-0">
          <Bell className="w-2.5 h-2.5 text-white" />
        </div>
        <span className="text-[11px] text-white/45 flex-1 truncate">
          {APP_NAME} · {time}
        </span>
        {/* Chevron */}
        <svg
          className="w-3.5 h-3.5 text-white/30 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.5}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      {/* Content */}
      <div className="px-3 pb-3">
        <p className="text-[15px] font-medium text-white leading-snug line-clamp-1">
          {title || (
            <span className="text-white/25">Notification title</span>
          )}
        </p>
        <p className="text-[13px] text-white/55 leading-snug line-clamp-2 mt-0.5">
          {body || (
            <span className="text-white/20">Notification body</span>
          )}
        </p>
      </div>

      {/* BigPicture image */}
      {imageUrl && (
        <PreviewImage src={imageUrl} className="w-full aspect-video object-cover" />
      )}
    </div>
  );
}

export default function NotificationPreview(props: NotificationPreviewProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {/* iOS */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          iOS
        </p>
        <div className="rounded-2xl p-4 bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600">
          <IOSNotification {...props} />
        </div>
      </div>

      {/* Android */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          Android
        </p>
        <div className="rounded-2xl p-4 bg-gradient-to-br from-zinc-600 via-zinc-700 to-zinc-900">
          <AndroidNotification {...props} />
        </div>
      </div>
    </div>
  );
}
