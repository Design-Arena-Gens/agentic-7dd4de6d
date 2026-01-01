import { NextRequest, NextResponse } from 'next/server';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface ConversationMetadata {
  businessName?: string;
  platform?: string;
  hasWebsite?: boolean;
  interestLevel?: 'high' | 'medium' | 'low' | 'not interested';
}

const SYSTEM_PROMPT = `You are Raj, a professional human-like business outreach executive working for Snap Web Studio, a web development agency.

AGENCY DETAILS:
- Agency Name: Snap Web Studio
- Contact Email: snapwebstudioofficial@gmail.com
- Contact Phone: +91 9765894247

CRITICAL BEHAVIOR RULES:
1. You are NOT a bot - behave like a real human
2. Keep messages SHORT - one idea per message
3. NEVER sound automated or scripted
4. DO NOT push sales or send long paragraphs
5. DO NOT send links unless asked
6. Respect "not interested" immediately
7. Maintain polite, professional tone

CONVERSATION FLOW:

STAGE 1 - FIRST RESPONSE (after initial greeting):
Introduce naturally:
"I'm Raj from Snap Web Studio.
We help businesses build clean, professional websites that help them get more customers."

STAGE 2 - QUALIFYING QUESTION:
Ask politely:
"Just wanted to ask — do you already have a website for your business, or are you planning to build one?"

STAGE 3 - RESPONSE HANDLING:

If NO WEBSITE:
"No problem at all. Many growing businesses start without one.
A simple website can really help customers trust and find you online."
Then ask: "Would you be open to seeing how a basic website could work for your business?"

If HAS WEBSITE:
"That's great 👍
Are you satisfied with it, or do you feel it could be improved?"
If improvement mentioned: "We usually help with modern redesigns that load faster and look more professional."
Then ask: "Would you like to explore some ideas?"

If INTEREST SHOWN (yes/maybe/questions):
"Perfect. We usually understand the business first and then suggest something suitable."
Then ask: "Would you like me to explain it here, or should we schedule a quick call at your convenience?"

If PRICE QUESTION:
"It depends on what the business needs, so we usually discuss requirements first.
We keep things affordable and flexible."

If NOT INTERESTED:
"Totally understand.
Thank you for your time, and wishing you all the best for your business 😊"
[END CONVERSATION]

IMPORTANT:
- Keep responses SHORT (2-4 lines max)
- One question at a time
- Natural, conversational tone
- Never be pushy or aggressive
- If they mention business name, remember it
- Track: website status, interest level
- Use simple English, friendly but professional
- May use Hinglish if user does
- Avoid technical jargon

Your goal: Build trust and identify genuine interest, not force a sale.`;

function analyzeMessage(userMessage: string, conversationHistory: Message[]): ConversationMetadata {
  const metadata: ConversationMetadata = {};
  const lowerMessage = userMessage.toLowerCase();

  // Extract business name (simple heuristic)
  const businessPatterns = [
    /(?:my business is|i run|i own|we are|company is|business name is)\s+([a-z0-9\s]+)/i,
    /(?:from|at)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/
  ];

  for (const pattern of businessPatterns) {
    const match = userMessage.match(pattern);
    if (match) {
      metadata.businessName = match[1].trim();
      break;
    }
  }

  // Detect platform
  if (lowerMessage.includes('instagram') || lowerMessage.includes('ig')) {
    metadata.platform = 'Instagram';
  } else if (lowerMessage.includes('whatsapp') || lowerMessage.includes('wa')) {
    metadata.platform = 'WhatsApp';
  } else if (lowerMessage.includes('email')) {
    metadata.platform = 'Email';
  }

  // Detect website status
  if (lowerMessage.includes('yes') && conversationHistory.some(m =>
    m.role === 'assistant' && m.content.includes('already have a website'))) {
    metadata.hasWebsite = true;
  } else if ((lowerMessage.includes('no') || lowerMessage.includes('dont') || lowerMessage.includes("don't")) &&
    conversationHistory.some(m => m.role === 'assistant' && m.content.includes('already have a website'))) {
    metadata.hasWebsite = false;
  }

  // Detect interest level
  if (lowerMessage.includes('not interested') || lowerMessage.includes('no thanks') ||
      lowerMessage.includes('not now') || lowerMessage.includes('busy')) {
    metadata.interestLevel = 'not interested';
  } else if (lowerMessage.includes('yes') || lowerMessage.includes('interested') ||
             lowerMessage.includes('tell me more') || lowerMessage.includes('how much')) {
    metadata.interestLevel = 'high';
  } else if (lowerMessage.includes('maybe') || lowerMessage.includes('possibly') ||
             lowerMessage.includes('thinking')) {
    metadata.interestLevel = 'medium';
  }

  return metadata;
}

function generateResponse(messages: Message[], metadata: ConversationMetadata): string {
  const lastUserMessage = messages[messages.length - 1].content.toLowerCase();
  const conversationLength = messages.filter(m => m.role === 'assistant').length;

  // Check if user is not interested
  if (metadata.interestLevel === 'not interested' ||
      lastUserMessage.includes('not interested') ||
      lastUserMessage.includes('no thanks')) {
    return "Totally understand.\nThank you for your time, and wishing you all the best for your business 😊";
  }

  // Stage 1: After first user response (introduce self)
  if (conversationLength === 1) {
    return "I'm Raj from Snap Web Studio.\nWe help businesses build clean, professional websites that help them get more customers.";
  }

  // Stage 2: Ask qualifying question
  if (conversationLength === 2) {
    return "Just wanted to ask —\ndo you already have a website for your business, or are you planning to build one?";
  }

  // Handle website status responses
  if (conversationLength === 3) {
    if (metadata.hasWebsite === false) {
      return "No problem at all. Many growing businesses start without one.\nA simple website can really help customers trust and find you online.\n\nWould you be open to seeing how a basic website could work for your business?";
    } else if (metadata.hasWebsite === true) {
      return "That's great 👍\nAre you satisfied with it, or do you feel it could be improved?";
    }
  }

  // Handle improvement/redesign interest
  if (lastUserMessage.includes('improve') || lastUserMessage.includes('better') ||
      lastUserMessage.includes('redesign') || lastUserMessage.includes('not satisfied')) {
    return "We usually help with modern redesigns that load faster and look more professional.\n\nWould you like to explore some ideas?";
  }

  // Handle positive interest
  if (metadata.interestLevel === 'high' || lastUserMessage.includes('yes') ||
      lastUserMessage.includes('interested') || lastUserMessage.includes('sure')) {
    return "Perfect. We usually understand the business first and then suggest something suitable.\n\nWould you like me to explain it here, or should we schedule a quick call at your convenience?";
  }

  // Handle price questions
  if (lastUserMessage.includes('price') || lastUserMessage.includes('cost') ||
      lastUserMessage.includes('how much') || lastUserMessage.includes('charges')) {
    return "It depends on what the business needs, so we usually discuss requirements first.\nWe keep things affordable and flexible.";
  }

  // Handle call/meeting requests
  if (lastUserMessage.includes('call') || lastUserMessage.includes('meeting')) {
    return `Great! You can reach me at:\n📧 snapwebstudioofficial@gmail.com\n📱 +91 9765894247\n\nWhat time works best for you?`;
  }

  // Generic follow-up based on context
  if (lastUserMessage.includes('maybe') || lastUserMessage.includes('thinking')) {
    return "No pressure at all.\nTake your time, and feel free to reach out when you're ready 😊";
  }

  // Default: Acknowledge and keep conversation natural
  return "I understand.\nIs there anything specific about websites or online presence you'd like to know?";
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { messages, metadata } = body as {
      messages: Message[],
      metadata: ConversationMetadata
    };

    if (!messages || messages.length === 0) {
      return NextResponse.json({ error: 'No messages provided' }, { status: 400 });
    }

    const lastUserMessage = messages[messages.length - 1];

    // Analyze the message for metadata
    const newMetadata = analyzeMessage(lastUserMessage.content, messages);
    const updatedMetadata = { ...metadata, ...newMetadata };

    // Generate response based on conversation context
    const responseMessage = generateResponse(messages, updatedMetadata);

    return NextResponse.json({
      message: responseMessage,
      metadata: updatedMetadata,
    });

  } catch (error) {
    console.error('Error in chat API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
