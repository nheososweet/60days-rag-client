/**
 * MessageBubble Component
 * Displays individual chat messages with thinking and markdown support
 */

'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ChatMessage } from '@/types/chat';
import { User, Bot, Lightbulb, Loader2, Brain, MessageSquare, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MessageBubbleProps {
    message: ChatMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) {
    const [isThinkingExpanded, setIsThinkingExpanded] = React.useState(true);
    const isUser = message.role === 'user';
    const formattedTime = message.timestamp.toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
    });

    return (
        <div
            className={cn(
                'flex gap-2 sm:gap-3 mb-3 sm:mb-4 animate-in fade-in slide-in-from-bottom-2',
                isUser ? 'flex-row-reverse' : 'flex-row'
            )}
        >
            {/* Avatar */}
            <div
                className={cn(
                    'shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center',
                    isUser
                        ? 'bg-blue-600 dark:bg-blue-500 text-white'
                        : 'bg-purple-600 dark:bg-purple-500 text-white'
                )}
            >
                {isUser ? <User size={16} className="sm:w-[18px] sm:h-[18px]" /> : <Bot size={16} className="sm:w-[18px] sm:h-[18px]" />}
            </div>

            {/* Message Content */}
            <div className={cn('flex-1 max-w-[85%] sm:max-w-[80%]', isUser && 'flex justify-end')}>
                <div className="space-y-2">
                    {/* Waiting for Response Indicator */}
                    {!isUser && message.loadingState === 'waiting' && (
                        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
                            <div className="flex items-center gap-3">
                                <Loader2 className="h-5 w-5 animate-spin text-blue-400" />
                                <span className="text-sm text-gray-300">Waiting for response...</span>
                            </div>
                        </div>
                    )}

                    {/* Thinking Section with Loading State */}
                    {!isUser && (message.thinking || message.loadingState === 'thinking') && (
                        <div className="bg-amber-950/40 border border-amber-800/50 rounded-lg overflow-hidden">
                            <button
                                onClick={() => setIsThinkingExpanded(!isThinkingExpanded)}
                                className="w-full flex items-center justify-between gap-2 p-3 hover:bg-amber-900/20 transition-colors"
                            >
                                <div className="flex items-center gap-2">
                                    {message.loadingState === 'thinking' ? (
                                        <>
                                            <Brain className="h-4 w-4 text-amber-400 animate-pulse" />
                                            <Loader2 className="h-3 w-3 animate-spin text-amber-400" />
                                            <span className="text-xs font-medium text-amber-400">Thinking...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Lightbulb className="h-4 w-4 text-amber-400" />
                                            <span className="text-xs font-medium text-amber-400">Thinking Process</span>
                                        </>
                                    )}
                                </div>
                                {message.thinking && (
                                    <div className="flex items-center gap-1 text-amber-400">
                                        {isThinkingExpanded ? (
                                            <ChevronUp className="h-4 w-4" />
                                        ) : (
                                            <ChevronDown className="h-4 w-4" />
                                        )}
                                    </div>
                                )}
                            </button>
                            {message.thinking && isThinkingExpanded && (
                                <div className="px-3 pb-3 text-sm text-amber-200 prose prose-sm prose-invert max-w-none">
                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                        {message.thinking}
                                    </ReactMarkdown>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Main Message - Only show when there's content or streaming answer */}
                    {(isUser || message.content || message.loadingState === 'streaming') && (
                        <div
                            className={cn(
                                'rounded-lg px-3 py-2 sm:px-4 sm:py-3',
                                isUser
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-muted text-foreground'
                            )}
                        >
                            {isUser ? (
                                <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                            ) : (
                                <>
                                    {message.content && (
                                        <div className="prose prose-sm prose-invert max-w-none">
                                            <ReactMarkdown
                                                remarkPlugins={[remarkGfm]}
                                                components={{
                                                    code: ({ className, children, ...props }) => {
                                                        const match = /language-(\w+)/.exec(className || '');
                                                        const isInline = !match;
                                                        return isInline ? (
                                                            <code
                                                                className="bg-gray-700/50 text-blue-300 px-1.5 py-0.5 rounded text-xs font-mono"
                                                                {...props}
                                                            >
                                                                {children}
                                                            </code>
                                                        ) : (
                                                            <pre className="bg-gray-900/50 border border-gray-700 rounded-lg p-3 overflow-x-auto">
                                                                <code className={className} {...props}>
                                                                    {children}
                                                                </code>
                                                            </pre>
                                                        );
                                                    },
                                                }}
                                            >
                                                {message.content}
                                            </ReactMarkdown>
                                        </div>
                                    )}

                                    {/* Streaming Content Indicator */}
                                    {message.loadingState === 'streaming' && (
                                        <div className="flex items-center gap-2 mt-3 text-blue-400">
                                            <MessageSquare className="h-4 w-4" />
                                            <Loader2 className="h-3 w-3 animate-spin" />
                                            <span className="text-xs">Generating response...</span>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    )}

                    {/* Timestamp */}
                    <div
                        className={cn(
                            'text-xs text-muted-foreground px-1',
                            isUser && 'text-right'
                        )}
                    >
                        {formattedTime}
                    </div>
                </div>
            </div>
        </div>
    );
}
