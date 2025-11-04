/**
 * Custom hook for chat functionality with streaming support
 */

'use client';

import { useState, useCallback, useRef } from 'react';
import { ChatMessage, ChatSettings, StreamChunk } from '@/types/chat';
import { ChatAPI } from '@/lib/api/chat';

export function useChat(initialSettings: ChatSettings) {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [isStreaming, setIsStreaming] = useState(false);
    const [settings, setSettings] = useState<ChatSettings>(initialSettings);
    const [conversationId, setConversationId] = useState<string | null>(null);
    const currentMessageRef = useRef<ChatMessage | null>(null);

    const sendMessage = useCallback(
        async (content: string) => {
            // Add user message
            const userMessage: ChatMessage = {
                id: `user-${Date.now()}`,
                role: 'user',
                content,
                timestamp: new Date(),
            };

            setMessages((prev) => [...prev, userMessage]);

            // Create assistant message placeholder with waiting state
            const assistantMessage: ChatMessage = {
                id: `assistant-${Date.now()}`,
                role: 'assistant',
                content: '',
                thinking: '',
                timestamp: new Date(),
                isStreaming: true,
                loadingState: 'waiting',
            };

            setMessages((prev) => [...prev, assistantMessage]);
            currentMessageRef.current = assistantMessage;
            setIsStreaming(true);

            let thinkingContent = '';
            let answerContent = '';
            let hasReceivedFirstChunk = false;
            let hasStartedThinking = false;
            let hasStartedAnswer = false;

            await ChatAPI.streamChat(
                content,
                {
                    model: settings.model,
                    temperature: settings.temperature,
                    maxTokens: settings.maxTokens,
                    systemInstruction: settings.systemInstruction || undefined,
                    thinkingBudget: settings.thinkingBudget,
                    includeThoughts: settings.includeThoughts,
                    conversationId: conversationId || undefined,
                },
                (data: StreamChunk) => {
                    // Update conversation ID
                    if (data.conversation_id && !conversationId) {
                        setConversationId(data.conversation_id);
                    }

                    // Mark that we received first chunk (no longer waiting)
                    if (!hasReceivedFirstChunk) {
                        hasReceivedFirstChunk = true;
                    }

                    // Handle different chunk types with loading states
                    if (data.type === 'thought') {
                        if (!hasStartedThinking) {
                            hasStartedThinking = true;
                            // Switch to thinking state
                            setMessages((prev) =>
                                prev.map((msg) =>
                                    msg.id === assistantMessage.id
                                        ? { ...msg, loadingState: 'thinking' }
                                        : msg
                                )
                            );
                        }
                        thinkingContent += data.chunk;
                        setMessages((prev) =>
                            prev.map((msg) =>
                                msg.id === assistantMessage.id
                                    ? { ...msg, thinking: thinkingContent, loadingState: 'thinking' }
                                    : msg
                            )
                        );
                    } else if (data.type === 'answer') {
                        if (!hasStartedAnswer) {
                            hasStartedAnswer = true;
                            // Switch to streaming answer state
                            setMessages((prev) =>
                                prev.map((msg) =>
                                    msg.id === assistantMessage.id
                                        ? { ...msg, loadingState: 'streaming' }
                                        : msg
                                )
                            );
                        }
                        answerContent += data.chunk;
                        setMessages((prev) =>
                            prev.map((msg) =>
                                msg.id === assistantMessage.id
                                    ? { ...msg, content: answerContent, loadingState: 'streaming' }
                                    : msg
                            )
                        );
                    } else if (data.type === 'error') {
                        setMessages((prev) =>
                            prev.map((msg) =>
                                msg.id === assistantMessage.id
                                    ? {
                                        ...msg,
                                        content: data.error || 'An error occurred',
                                        isStreaming: false,
                                        loadingState: null,
                                    }
                                    : msg
                            )
                        );
                    }
                },
                (error: Error) => {
                    console.error('Streaming error:', error);
                    setMessages((prev) =>
                        prev.map((msg) =>
                            msg.id === assistantMessage.id
                                ? {
                                    ...msg,
                                    content: `Error: ${error.message}`,
                                    isStreaming: false,
                                }
                                : msg
                        )
                    );
                    setIsStreaming(false);
                },
                () => {
                    // Complete streaming - clear loading state
                    setMessages((prev) =>
                        prev.map((msg) =>
                            msg.id === assistantMessage.id
                                ? { ...msg, isStreaming: false, loadingState: null }
                                : msg
                        )
                    );
                    setIsStreaming(false);
                    currentMessageRef.current = null;
                }
            );
        },
        [settings, conversationId]
    );

    const updateSettings = useCallback((newSettings: Partial<ChatSettings>) => {
        setSettings((prev) => ({ ...prev, ...newSettings }));
    }, []);

    const clearChat = useCallback(() => {
        setMessages([]);
        setConversationId(null);
    }, []);

    return {
        messages,
        isStreaming,
        settings,
        sendMessage,
        updateSettings,
        clearChat,
    };
}
