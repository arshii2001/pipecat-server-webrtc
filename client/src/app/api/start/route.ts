import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const botStartUrl =
    process.env.BOT_START_URL || 'http://localhost:7860/start';

  if (!process.env.BOT_START_URL) {
    console.warn(
      'BOT_START_URL not configured, using default: http://localhost:7860/start'
    );
  }

  try {
    // Parse the request body from the client
    const requestData = await request.json();

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (process.env.BOT_START_PUBLIC_API_KEY) {
      headers.Authorization = `Bearer ${process.env.BOT_START_PUBLIC_API_KEY}`;
    }

    // Extract curriculum context (grade, index, history) sent by the client.
    // Pipecat's /start endpoint stores request_data["body"] into active_sessions,
    // which is then forwarded as runner_args.body to bot.py.
    // So we nest grade + index + history under the "body" key here.
    const { grade, index, history, ...restData } = requestData;

    const forwardBody: Record<string, unknown> = { ...restData };

    if (grade !== undefined || index !== undefined || history !== undefined) {
      forwardBody.body = {
        ...(typeof forwardBody.body === 'object' && forwardBody.body !== null
          ? (forwardBody.body as Record<string, unknown>)
          : {}),
        ...(grade !== undefined && { grade }),
        ...(index !== undefined && { index }),
        ...(history !== undefined && { history }),
      };
    }

    // Pass through the (possibly augmented) request data to the Pipecat bot
    const response = await fetch(botStartUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(forwardBody),
    });

    if (!response.ok) {
      throw new Error(`Failed to connect to Pipecat: ${response.statusText}`);
    }

    const data = await response.json();

    if (data.error) {
      throw new Error(data.error);
    }

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { error: `Failed to process connection request: ${error}` },
      { status: 500 }
    );
  }
}
