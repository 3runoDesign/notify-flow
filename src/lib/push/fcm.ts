import * as admin from "firebase-admin";

interface SendFcmParams {
  serviceAccount: string;
  token: string;
  title: string;
  body: string;
  data: Record<string, unknown>;
  imageUrl?: string;
}

function toStringRecord(data: Record<string, unknown>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(data).map(([k, v]) => [
      k,
      typeof v === "string" ? v : JSON.stringify(v),
    ]),
  );
}

export async function sendFcm({
  serviceAccount,
  token,
  title,
  body,
  data,
  imageUrl,
}: SendFcmParams): Promise<string> {
  const credential = JSON.parse(serviceAccount);

  const appName = `fcm-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const app = admin.initializeApp(
    { credential: admin.credential.cert(credential) },
    appName,
  );

  try {
    const messageId = await admin.messaging(app).send({
      token,
      notification: { title, body },
      data: toStringRecord(data),
      ...(imageUrl && {
        android: { notification: { imageUrl } },
        apns: {
          payload: { aps: { mutableContent: true } },
          fcmOptions: { imageUrl },
        },
      }),
    });
    return messageId;
  } finally {
    await app.delete();
  }
}
