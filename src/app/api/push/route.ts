import { sendExpo } from "@/lib/push/expo";
import { sendFcm } from "@/lib/push/fcm";
import { NextRequest, NextResponse } from "next/server";

interface TokenTarget {
  label: string;
  token: string;
}

interface PushRequest {
  provider: "firebase" | "expo";
  tokens: TokenTarget[];
  title: string;
  body: string;
  payload: Record<string, unknown>;
  serviceAccount?: string;
  imageUrl?: string;
}

export async function POST(req: NextRequest) {
  const { provider, tokens, title, body, payload, serviceAccount, imageUrl } =
    (await req.json()) as PushRequest;

  if (!tokens?.length) {
    return NextResponse.json({ error: "No tokens provided" }, { status: 400 });
  }

  if (provider === "firebase" && !serviceAccount) {
    return NextResponse.json(
      { error: "serviceAccount is required for Firebase" },
      { status: 400 },
    );
  }

  const results = await Promise.all(
    tokens.map(async ({ label, token }) => {
      try {
        const messageId =
          provider === "firebase"
            ? await sendFcm({
                serviceAccount: serviceAccount!,
                token,
                title,
                body,
                data: payload ?? {},
                imageUrl,
              })
            : await sendExpo({ token, title, body, data: payload ?? {}, imageUrl });

        return { label, token, success: true, messageId };
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        return { label, token, success: false, error: message };
      }
    }),
  );

  return NextResponse.json({ results });
}
