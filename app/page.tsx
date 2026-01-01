'use client';

import { useState, useRef, useEffect } from 'react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ConversationMetadata {
  businessName?: string;
  platform?: string;
  hasWebsite?: boolean;
  interestLevel?: 'high' | 'medium' | 'low' | 'not interested';
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [metadata, setMetadata] = useState<ConversationMetadata>({});
  const [conversationStarted, setConversationStarted] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const startConversation = async () => {
    setConversationStarted(true);
    const initialMessage: Message = {
      role: 'assistant',
      content: "Hi 👋\nI came across your business and wanted to quickly connect.",
      timestamp: new Date(),
    };
    setMessages([initialMessage]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          metadata,
        }),
      });

      const data = await response.json();

      const assistantMessage: Message = {
        role: 'assistant',
        content: data.message,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);

      if (data.metadata) {
        setMetadata(data.metadata);
      }
    } catch (error) {
      console.error('Error:', error);
      const errorMessage: Message = {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const resetConversation = () => {
    setMessages([]);
    setMetadata({});
    setConversationStarted(false);
    setInput('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto max-w-4xl p-4 h-screen flex flex-col">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-t-lg shadow-lg p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Snap Web Studio</h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">AI Outreach Assistant</p>
            </div>
            {conversationStarted && (
              <button
                onClick={resetConversation}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm transition-colors"
              >
                Reset Chat
              </button>
            )}
          </div>

          {/* Metadata Display */}
          {conversationStarted && Object.keys(metadata).length > 0 && (
            <div className="mt-4 p-3 bg-blue-50 dark:bg-gray-700 rounded-lg">
              <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">Conversation Tracking:</p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {metadata.businessName && (
                  <div><span className="font-medium">Business:</span> {metadata.businessName}</div>
                )}
                {metadata.platform && (
                  <div><span className="font-medium">Platform:</span> {metadata.platform}</div>
                )}
                {metadata.hasWebsite !== undefined && (
                  <div><span className="font-medium">Has Website:</span> {metadata.hasWebsite ? 'Yes' : 'No'}</div>
                )}
                {metadata.interestLevel && (
                  <div><span className="font-medium">Interest:</span> {metadata.interestLevel}</div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Messages Area */}
        <div className="flex-1 bg-white dark:bg-gray-800 overflow-y-auto p-6 space-y-4">
          {!conversationStarted ? (
            <div className="flex flex-col items-center justify-center h-full">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-4">
                  Welcome to Snap Web Studio
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mb-2">
                  Professional AI-powered business outreach assistant
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-500">
                  Contact: snapwebstudioofficial@gmail.com | +91 9765894247
                </p>
              </div>
              <button
                onClick={startConversation}
                className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-lg font-semibold transition-colors shadow-lg"
              >
                Start Conversation
              </button>
              <div className="mt-8 max-w-2xl text-sm text-gray-600 dark:text-gray-400">
                <p className="mb-2">This AI assistant will:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Engage naturally like a human outreach executive</li>
                  <li>Identify website needs for businesses</li>
                  <li>Maintain professional, non-pushy conversations</li>
                  <li>Track conversation metadata automatically</li>
                </ul>
              </div>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-500">
              <p>Starting conversation...</p>
            </div>
          ) : (
            <>
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg p-4 ${
                      message.role === 'user'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{message.content}</p>
                    <span className="text-xs opacity-70 mt-2 block">
                      {message.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4">
                    <div className="flex space-x-2">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Input Area */}
        {conversationStarted && (
          <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-b-lg shadow-lg p-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex space-x-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white rounded-lg font-semibold transition-colors"
              >
                Send
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
