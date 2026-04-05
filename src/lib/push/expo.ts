interface SendExpoParams {
  token: string;
  title: string;
  body: string;
  data: Record<string, unknown>;
  imageUrl?: string;
}

interface ExpoPushResponse {
  data: {
    status: "ok" | "error";
    id?: string;
    message?: string;
    details?: unknown;
  };
}

export async function sendExpo({
  token,
  title,
  body,
  data,
  imageUrl,
}: SendExpoParams): Promise<string> {
  const response = await fetch("https://exp.host/--/api/v2/push/send", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Accept-Encoding": "gzip, deflate",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      to: token,
      title,
      body,
      data: Object.fromEntries(
        Object.entries(data).map(([k, v]) => [
          k,
          typeof v === "string" ? v : JSON.stringify(v),
        ]),
      ),
      ...(imageUrl && { richContent: { image: imageUrl } }),
    }),
  });

  if (!response.ok) {
    throw new Error(`Expo API error: ${response.status} ${response.statusText}`);
  }

  const result: ExpoPushResponse = await response.json();

  if (result.data.status === "error") {
    throw new Error(result.data.message ?? "Unknown Expo error");
  }

  return result.data.id ?? "expo-sent";
}
