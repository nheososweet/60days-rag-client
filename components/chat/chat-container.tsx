/**
 * ChatContainer Component
 * Main chat interface with messages, input, and settings
 */

'use client';

import React, { useState } from 'react';
import { useChat } from '@/lib/hooks/use-chat';
import { MessageList } from './message-list';
import { ChatInput } from './chat-input';
import { SettingsPanel } from './settings-panel';
import { Button } from '@/components/ui/button';
import { Settings2, X, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const DEFAULT_SETTINGS = {
    model: 'gemini-2.5-flash',
    temperature: 0.7,
    maxTokens: 2048,
    systemInstruction: 'You are a helpful AI assistant.',
    thinkingBudget: -1,
    includeThoughts: true,
};

export function ChatContainer() {
    const [showSettings, setShowSettings] = useState(false);
    const { messages, isStreaming, settings, sendMessage, updateSettings, clearChat } =
        useChat(DEFAULT_SETTINGS);

    return (
        <div className="h-screen flex flex-col bg-gray-950">
            {/* Header */}
            <div className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm shrink-0">
                <div className="flex items-center justify-between px-3 sm:px-4 py-2 sm:py-3 max-w-7xl mx-auto gap-2">
                    <div className="min-w-0 flex-1">
                        <h1 className="text-base sm:text-xl font-bold text-gray-100 flex items-center gap-1.5 sm:gap-2">
                            <span className="truncate">60Days RAG Chat</span>
                            <span className="text-xs sm:text-sm font-normal px-1.5 sm:px-2 py-0.5 rounded-full bg-blue-600/20 text-blue-400 border border-blue-500/30 shrink-0">
                                Beta
                            </span>
                        </h1>
                        <p className="text-xs sm:text-sm text-gray-400 hidden sm:block">
                            Powered by Gemini AI with Thinking Mode ✨
                        </p>
                    </div>
                    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                        {messages.length > 0 && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={clearChat}
                                disabled={isStreaming}
                                className="border-gray-700 bg-gray-800 hover:bg-gray-700 text-gray-200 h-8 sm:h-9 px-2 sm:px-3"
                            >
                                <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 sm:mr-2" />
                                <span className="hidden sm:inline">Clear</span>
                            </Button>
                        )}
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowSettings(!showSettings)}
                            className={cn(
                                "border-gray-700 text-gray-200 transition-colors h-8 sm:h-9 px-2 sm:px-3",
                                showSettings
                                    ? "bg-blue-600 hover:bg-blue-700 border-blue-500"
                                    : "bg-gray-800 hover:bg-gray-700"
                            )}
                        >
                            {showSettings ? (
                                <>
                                    <X className="h-3.5 w-3.5 sm:h-4 sm:w-4 sm:mr-2" />
                                    <span className="hidden sm:inline">Close</span>
                                </>
                            ) : (
                                <>
                                    <Settings2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 sm:mr-2" />
                                    <span className="hidden sm:inline">Settings</span>
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex overflow-hidden relative">
                {/* Chat Area */}
                <div className="flex-1 flex flex-col overflow-hidden bg-gray-950">
                    <MessageList messages={messages} isStreaming={isStreaming} />
                    <ChatInput
                        onSend={sendMessage}
                        disabled={isStreaming}
                        placeholder={
                            isStreaming
                                ? 'Waiting for response...'
                                : 'Type your message...'
                        }
                    />
                </div>

                {/* Settings Panel - Desktop: slide in from right, Mobile: overlay */}
                <div
                    className={cn(
                        'border-l border-gray-800 bg-gray-900/95 md:bg-gray-900/30 backdrop-blur-sm transition-all duration-300 overflow-hidden',
                        // Mobile: full screen overlay
                        'fixed md:relative inset-0 md:inset-auto z-50 md:z-auto',
                        showSettings ? 'w-full md:w-96' : 'w-0'
                    )}
                >
                    {showSettings && (
                        <div className="w-full h-full overflow-y-auto p-4">
                            <SettingsPanel
                                settings={settings}
                                onSettingsChange={updateSettings}
                                disabled={isStreaming}
                                onClose={() => setShowSettings(false)}
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
