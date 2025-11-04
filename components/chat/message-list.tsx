/**
 * MessageList Component
 * Scrollable container for chat messages with auto-scroll
 */

'use client';

import React, { useEffect, useRef } from 'react';
import { ChatMessage } from '@/types/chat';
import { MessageBubble } from './message-bubble';

interface MessageListProps {
    messages: ChatMessage[];
    isStreaming?: boolean;
}

export function MessageList({ messages, isStreaming }: MessageListProps) {
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const viewportRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom when new messages arrive or streaming
    useEffect(() => {
        // Use setTimeout to ensure DOM is updated before scrolling
        const timer = setTimeout(() => {
            if (messagesEndRef.current) {
                messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
            }
        }, 100);

        return () => clearTimeout(timer);
    }, [messages, isStreaming, messages.length]);

    if (messages.length === 0) {
        return (
            <div className="flex-1 flex items-center justify-center p-8 bg-gray-950">
                <div className="text-center space-y-3">
                    <div className="w-16 h-16 mx-auto rounded-full bg-gray-800/50 flex items-center justify-center border border-gray-700">
                        <svg
                            className="w-8 h-8 text-gray-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                            />
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-gray-200">Start a Conversation</h3>
                        <p className="text-sm text-gray-400 mt-1">
                            Send a message to begin chatting with Gemini AI ✨
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex-1 overflow-y-auto px-2 sm:px-4 bg-gray-950" ref={viewportRef}>
            <div className="max-w-4xl mx-auto py-3 sm:py-4 space-y-3 sm:space-y-4">
                {messages.map((message) => (
                    <MessageBubble key={message.id} message={message} />
                ))}
                <div ref={messagesEndRef} className="h-3 sm:h-4" />
            </div>
        </div>
    );
}
