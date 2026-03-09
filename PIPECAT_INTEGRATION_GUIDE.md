# Pipecat Voice Agent: Integration & Context Guide

This guide provides the technical specifications required to integrate the **Curriculum-Aware Pipecat Voice Agent** into any web application. It covers context injection (Grade/Topic), session memory (Chat History), and WebRTC orchestration.

---

## 1. System Architecture

- **Backend**: Python (Pipecat, FastAPI, Groq/Deepgram/ElevenLabs).
- **Frontend**: Next.js (Tailwind, `@pipecat-ai/voice-ui-kit`).
- **Communication**: WebRTC for real-time audio; HTTP `/start` for session initialization.

---

## 2. Contextual Context Schema (The "Body" Payload)

The bot expects specific metadata in the initialization request to set the teaching context.

| Key | Type | Description |
|---|---|---|
| `grade` | `string` | Curriculum grade level (e.g., `"3"`, `"4"`, `"5"`). |
| `index` | `number` | Unique topic index matching `3_counting_final.json`. |
| `history` | `array` | Pre-existing conversation: `[{"role": "user", "content": "..."}, ...]`. |

---

## 3. Backend Integration (bot.py)

### Requirement: Runner Body Access
The Pipecat `SmallWebRTCRunnerArguments` must be used to capture the extra context from the `/start` request.

```python
# bot.py entry point
async def bot(runner_args: RunnerArguments):
    body = getattr(runner_args, "body", {}) or {}
    grade = body.get("grade", "3")
    history = body.get("history", [])
    # ... pass to pipeline initialization
```

### Context Injection
Inject history and system prompt into the LLM context immediately after the system message.
```python
messages = [{"role": "system", "content": curriculum_prompt}]
if history:
    messages.extend(history)
```

---

## 4. Next.js Integration (Frontend)

### A. The API Proxy Requirement (CRITICAL)
Pipecat's default `/start` endpoint stores `request_data["body"]` as the session context. To pass custom data (`grade`, `history`), the Next.js API route **must nest** these keys under a `body` property.

**`src/app/api/start/route.ts`**:
```typescript
const { grade, index, history, ...rest } = await request.json();

const forwardBody = {
  ...rest,
  body: { grade, index, history } // Nesting is mandatory for Pipecat recognition
};

const response = await fetch(botUrl, {
  method: 'POST',
  body: JSON.stringify(forwardBody),
});
```

### B. Connecting with Context
Use `useMemo` to ensure `connectParams` are reactive to UI state (Grade/Topic/History).

```typescript
const connectParams = useMemo(() => ({
  transport: 'webrtc',
  requestData: {
    grade,
    index: topicIndex,
    history: dummyHistory
  }
}), [grade, topicIndex, dummyHistory]);

// Pass to PipecatAppBase
<PipecatAppBase connectParams={connectParams}>...</PipecatAppBase>
```

---

## 5. Deployment & Configuration

### Required Environment Variables
- `GROQ_API_KEY`: For the LLM.
- `DEEPGRAM_API_KEY`: For STT.
- `ELEVENLABS_API_KEY`: For TTS.
- `BOT_START_URL`: URL of the Pipecat server (e.g., `http://localhost:7860/start`).

---

## 6. Important Considerations

1.  **WebRTC Proxies**: Ensure your `/api/start` route correctly handles headers and timeouts, as WebRTC negotiation is sensitive to latency.
2.  **Voice Control**: The bot is configured to support voice-triggered voice switching ("switch voice"). Ensure the LLM tools are properly defined if this functionality is moved to a new codebase.
3.  **Prompt Engineering**: The `bot.py` contains a structured prompt builder (`load_curriculum_context`). This builder relies on the presence of `3_counting_final.json` in the backend content directory.
