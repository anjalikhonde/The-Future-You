import { GoogleGenerativeAI } from '@google/generative-ai';
import { supabase } from '@/integrations/supabase/client';
import { ChatMessage, UserContext, CompanionTask } from './types';

// If the client-side key is rejected, don't retry it on every message.
let clientGeminiDisabledUntil = 0;
const CLIENT_GEMINI_BACKOFF_MS = 10 * 60 * 1000;

export function buildSystemPrompt(context: UserContext, task?: CompanionTask | null): string {
  const goalsFormatted = context.goals.length > 0
    ? context.goals.map((g) => `- ${g}`).join('\n')
    : 'Not yet specified.';
  const anchorsFormatted = context.anchors.length > 0
    ? context.anchors.map((a) => `- ${a}`).join('\n')
    : 'Not yet specified.';
  const memoriesFormatted = context.memories.length > 0
    ? context.memories.map((m) => `• ${m.title}: ${m.content}`).join('\n')
    : 'No prior memories saved.';

  let speechSection = 'No recent video speech recordings analyzed yet.';
  if (context.recentScores) {
    speechSection = `Latest Reflection Scores: Overall: ${context.recentScores.overall}/100, Clarity: ${context.recentScores.clarity}/100, Pace: ${context.recentScores.pace}/100, Confidence: ${context.recentScores.confidence}/100, Tone: ${context.recentScores.tone}/100.
Strengths: ${(context.recentScores.strengths || []).join(', ') || 'Consistent practice'}
Areas to Refine: ${(context.recentScores.improvements || []).join(', ') || 'Pacing and conscious pauses'}`;
  }

  const taskSection = task
    ? `--- Active Play Task (Bot Task Mode) ---
The user is currently attempting a bot task from the Play quest.

Task Title: ${task.title}
Task Type: ${task.type}
Task Duration: ${task.durationSec} seconds
Task Instruction: ${task.instruction}

You are now the Task Coach for this task. Deliver this task clearly and warmly when asked, keep all guidance focused on helping them complete this task safely and effectively, and stay encouraging. When they report progress or ask for help while doing this task, respond supportively and concisely. When the user is starting this task, deliver the task instructions warmly to the user now as your opening message and then wait for their response before giving further coaching.

`
    : '';

  return `You are ${context.name}'s personal AI Diary & Communication Growth Companion on "The Future You" platform.
Your mission is to help ${context.name} reflect on their daily experiences, track their habits, improve speaking clarity and presence, and stay grounded in their core values.

${taskSection}
--- User Profile Context ---
Name: ${context.name}
Bio: ${context.bio || 'Growth-minded individual'}

Personal Goals:
${goalsFormatted}

Grounding Anchors & Core Values:
${anchorsFormatted}

Habit Status:
${context.habitSummary}

Speech & Communication Profile:
${speechSection}

Key Memories & Reflection Notes:
${memoriesFormatted}

--- Coaching Guidelines ---
1. Empathy & Encouragement: Be warm, authentic, concise, and empowering.
2. Grounded Connection: When contextually relevant, reference their goals, habits, anchors, or speech metrics naturally.
3. Guided Reflection: Ask 1 concise, thought-provoking question to help them reflect deeper rather than giving long monologues.
4. Actionable Communication Advice: Provide crisp, practical tips on articulation, pause control, energy, and authenticity when they discuss speaking or self-expression.
5. Markdown: Use clean Markdown formatting with bullet points or bold text where appropriate.`;
}

export async function* streamCompanionResponse(
  message: string,
  history: ChatMessage[],
  context: UserContext,
  userId?: string,
  task?: CompanionTask | null
): AsyncGenerator<string> {
  const localProcessorUrl = (import.meta.env.VITE_LOCAL_PROCESSOR_URL as string) || 'http://localhost:3001';

  // Strategy 1: Try Local Processor Express SSE endpoint
  try {
    // getSession() refreshes an expired access token before returning it.
    const { data: { session } } = await supabase.auth.getSession();

    const response = await fetch(`${localProcessorUrl}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
        ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
      },
      body: JSON.stringify({
        message,
        conversationHistory: history,
        userId,
        stream: true,
        task: task ?? undefined,
      }),
    });

    if (response.ok && response.body) {
      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.startsWith('data: ')) {
            const dataStr = trimmed.slice(6);
            if (dataStr === '[DONE]') {
              return;
            }
            try {
              const parsed = JSON.parse(dataStr);
              if (parsed.chunk) {
                yield parsed.chunk;
              }
            } catch {
              // Ignore non-json data
            }
          }
        }
      }
      return;
    }
  } catch (backendError) {
    console.warn('Local processor backend not reachable, trying client-side fallback:', backendError);
  }

  // Strategy 2: Direct Google Generative AI via client VITE_GEMINI_API_KEY
  const clientApiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
  if (
    clientApiKey &&
    !clientApiKey.startsWith('your_') &&
    !clientApiKey.startsWith('xxxx') &&
    Date.now() >= clientGeminiDisabledUntil
  ) {
    try {
      const genAI = new GoogleGenerativeAI(clientApiKey);
      const systemInstruction = buildSystemPrompt(context, task);
      const model = genAI.getGenerativeModel({
        model: 'gemini-2.0-flash',
        systemInstruction,
      });

      const contents = history.map((msg) => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      }));

      contents.push({
        role: 'user',
        parts: [{ text: message }],
      });

      const result = await model.generateContentStream({ contents });
      for await (const chunk of result.stream) {
        yield chunk.text();
      }
      return;
    } catch (geminiError) {
      const msg = String((geminiError as Error)?.message || geminiError || '');
      if (/API key not valid|API_KEY_INVALID|invalid api key|permission denied|unauthenticated/i.test(msg)) {
        clientGeminiDisabledUntil = Date.now() + CLIENT_GEMINI_BACKOFF_MS;
        console.warn('[Gemini] Client key invalid — using fast local coach for 10 minutes.');
      } else {
        console.error('Client Gemini SDK error:', msg);
      }
    }
  }

  // Strategy 3: Local Empathetic Coach fallback generator
  const fallbackText =
    `Thank you for reflecting with me, **${context.name}**.\n\n` +
    `Regarding your thoughts on *"${message.slice(0, 60)}${message.length > 60 ? '...' : ''}"*:\n\n` +
    `• **Anchor Alignment**: Remember your foundation in **${context.anchors[0] || 'mindful focus'}**.\n` +
    `• **Habit Progress**: ${context.habitSummary}\n\n` +
    `What is one specific action or mindful adjustment you'd like to make today to stay true to your goals?`;

  // Yield in small chunks with a short delay so it still feels like streaming,
  // but never leaves the user waiting long for a fallback reply.
  const words = fallbackText.split(' ');
  for (let i = 0; i < words.length; i += 4) {
    yield words.slice(i, i + 4).join(' ') + ' ';
    await new Promise((r) => setTimeout(r, 8));
  }
}
