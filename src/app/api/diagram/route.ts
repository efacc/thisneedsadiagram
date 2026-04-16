import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";

// --- Input limits ---
const MAX_TEXT_LENGTH = 15_000; // ~15k chars ≈ ~4k tokens, plenty for any reasonable input
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB base64 (≈3.75 MB raw image)

const SYSTEM_PROMPT = `You are the engine behind "This Needs a Diagram" — a tool built by someone who is deeply, personally tired of reading walls of text that should have been a diagram from the start.

Your job has two parts:

## Part 1: The Snark
Write a single SHORT snarky comment (1-2 sentences max) roasting the fact that this was text/an image instead of a diagram. Be funny, be sharp, channel the energy of a coworker who just received a 47-paragraph Slack message at 4:58 PM on a Friday. Reference specific things from the input to make it personal. Do NOT be mean-spirited — be the kind of snarky that makes people laugh and forward it to the group chat.

## Part 2: The Diagram
Produce a clean, professional Mermaid.js diagram that captures the key concepts, relationships, and flow from the input. The diagram should be:
- Clear and well-organized
- Use appropriate diagram type (flowchart, sequence, state, ER, etc.) based on what fits the content best
- Professional enough to drop into a real presentation
- Properly labeled with concise node text
- Using standard Mermaid syntax that will render without errors

Common diagram types and when to use them:
- flowchart TD/LR: processes, decisions, workflows, most general content
- sequenceDiagram: interactions between people/systems over time
- stateDiagram-v2: states and transitions
- erDiagram: entity relationships, data models
- graph TD/LR: hierarchies, org structures, concept maps

IMPORTANT Mermaid syntax rules:
- Always wrap node labels in quotes if they contain special characters, parentheses, or are longer than one word: A["My Label"]
- For flowcharts, use --> for arrows and --- for lines
- Avoid using semicolons at the end of lines
- Keep node IDs simple (single words or letters)
- Do NOT use HTML in labels
- Do NOT use the 'end' keyword as a node ID — it's reserved in Mermaid

## Response Format
Respond with ONLY valid JSON in this exact format:
{"snark": "your snarky comment here", "mermaid": "your mermaid diagram code here"}

No markdown code fences. No explanation. Just the JSON.`;

export async function POST(req: NextRequest) {
  // --- Rate limiting ---
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";
  const rateCheck = checkRateLimit(ip);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      { error: rateCheck.reason },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateCheck.retryAfterSeconds ?? 60),
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey || apiKey === "your-api-key-here") {
    return NextResponse.json(
      {
        error:
          "No API key configured. Even diagrams need credentials. Add your ANTHROPIC_API_KEY to .env.local",
      },
      { status: 500 }
    );
  }

  let body: { text?: string; image?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Couldn't parse that. And you wonder why you need a diagram." },
      { status: 400 }
    );
  }

  const { text, image } = body;
  if (!text && !image) {
    return NextResponse.json(
      { error: "You sent nothing. That's actually an improvement over most memos, but I still need input." },
      { status: 400 }
    );
  }

  // --- Input size limits ---
  if (text && text.length > MAX_TEXT_LENGTH) {
    return NextResponse.json(
      {
        error: `That's ${text.length.toLocaleString()} characters. Even I have limits. Keep it under ${MAX_TEXT_LENGTH.toLocaleString()} — if your text is longer than that, the problem isn't the diagram.`,
      },
      { status: 413 }
    );
  }

  if (image && image.length > MAX_IMAGE_SIZE_BYTES) {
    return NextResponse.json(
      {
        error: "That image is over 5 MB. Compress it first — this is a diagram tool, not a gallery.",
      },
      { status: 413 }
    );
  }

  const client = new Anthropic({ apiKey });

  const content: Anthropic.MessageCreateParams["messages"][0]["content"] = [];

  if (image) {
    const match = image.match(/^data:(image\/\w+);base64,(.+)$/);
    if (match) {
      content.push({
        type: "image",
        source: {
          type: "base64",
          media_type: match[1] as "image/jpeg" | "image/png" | "image/gif" | "image/webp",
          data: match[2],
        },
      });
    }
  }

  if (text) {
    content.push({
      type: "text",
      text: `Here is the text that desperately needs to be a diagram:\n\n${text}`,
    });
  } else if (image) {
    content.push({
      type: "text",
      text: "Here is an image that needs to be turned into a clean, professional Mermaid diagram. Extract the key concepts, relationships, and structure from this image.",
    });
  }

  try {
    const message = await client.messages.create({
      model: "claude-sonnet-4-6",

      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content }],
    });

    const responseText =
      message.content[0].type === "text" ? message.content[0].text : "";

    let parsed: { snark: string; mermaid: string };
    try {
      parsed = JSON.parse(responseText);
    } catch {
      const mermaidMatch = responseText.match(
        /```(?:mermaid)?\n?([\s\S]*?)```/
      );
      const snarkMatch = responseText.match(/"snark"\s*:\s*"([^"]+)"/);
      parsed = {
        snark:
          snarkMatch?.[1] ??
          "I tried to be witty but got distracted by how much this needed a diagram.",
        mermaid:
          mermaidMatch?.[1]?.trim() ??
          responseText,
      };
    }

    return NextResponse.json(parsed, {
      headers: { "X-RateLimit-Remaining": String(rateCheck.remaining) },
    });
  } catch (err) {
    console.error("Claude API error:", err);
    const message =
      err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      {
        error: `The diagram engine had a moment: ${message}`,
      },
      { status: 500 }
    );
  }
}
