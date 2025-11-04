/**
 * ChatInput Component
 * Modern text input area for sending messages
 */

'use client';

import React, { useState, useRef, KeyboardEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Send, Loader2, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChatInputProps {
    onSend: (message: string) => void;
    disabled?: boolean;
    placeholder?: string;
}

export function ChatInput({
    onSend,
    disabled = false,
    placeholder = 'Type your message...',
}: ChatInputProps) {
    const [message, setMessage] = useState('');
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const handleSend = () => {
        if (message.trim() && !disabled) {
            onSend(message.trim());
            setMessage('');

            // Reset textarea height
            if (textareaRef.current) {
                textareaRef.current.style.height = 'auto';
            }
        }
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setMessage(e.target.value);

        // Auto-resize textarea
        e.target.style.height = 'auto';
        e.target.style.height = Math.min(e.target.scrollHeight, 200) + 'px';
    };

    return (
        <div className="border-t border-gray-800 bg-gray-950/50 backdrop-blur-sm p-2 sm:p-4 shrink-0">
            <div className="max-w-4xl mx-auto">
                {/* Input Container */}
                <div className="relative">
                    <div className="flex gap-2 sm:gap-3 items-end bg-gray-900/80 border border-gray-700 rounded-2xl p-2 sm:p-3 focus-within:border-blue-500/50 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
                        {/* AI Icon - Hidden on mobile */}
                        <div className="shrink-0 pb-1 hidden sm:block">
                            <div className="w-8 h-8 rounded-lg bg-linear-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                                <Sparkles className="h-4 w-4 text-white" />
                            </div>
                        </div>

                        {/* Textarea */}
                        <textarea
                            ref={textareaRef}
                            value={message}
                            onChange={handleInput}
                            onKeyDown={handleKeyDown}
                            placeholder={placeholder}
                            disabled={disabled}
                            rows={1}
                            className={cn(
                                'flex-1 resize-none bg-transparent border-none outline-none',
                                'text-sm text-gray-100 placeholder:text-gray-500',
                                'max-h-[200px] overflow-y-auto py-2',
                                'disabled:cursor-not-allowed disabled:opacity-50',
                                'scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent'
                            )}
                        />

                        {/* Send Button */}
                        <Button
                            onClick={handleSend}
                            disabled={disabled || !message.trim()}
                            size="icon"
                            className={cn(
                                'h-9 w-9 sm:h-10 sm:w-10 rounded-xl shrink-0',
                                'bg-linear-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700',
                                'disabled:opacity-50 disabled:cursor-not-allowed',
                                'transition-all duration-200',
                                'shadow-lg shadow-blue-500/20'
                            )}
                        >
                            {disabled ? (
                                <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
                            ) : (
                                <Send className="h-4 w-4 sm:h-5 sm:w-5" />
                            )}
                        </Button>
                    </div>
                </div>

                {/* Hint Text */}
                <div className="flex items-center justify-between mt-2 px-1">
                    <p className="text-xs text-gray-500 hidden sm:block">
                        <kbd className="px-1.5 py-0.5 text-xs bg-gray-800 border border-gray-700 rounded">Enter</kbd> to send •
                        <kbd className="px-1.5 py-0.5 text-xs bg-gray-800 border border-gray-700 rounded ml-1">Shift + Enter</kbd> for new line
                    </p>
                    {message.length > 0 && (
                        <p className="text-xs text-gray-500 sm:ml-auto">
                            {message.length} characters
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
