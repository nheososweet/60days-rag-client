/**
 * SettingsPanel Component
 * Panel for configuring chat settings like model, temperature, thinking mode
 */

'use client';

import React from 'react';
import { ChatSettings } from '@/types/chat';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Settings2, Lightbulb, Thermometer, Hash, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface SettingsPanelProps {
    settings: ChatSettings;
    onSettingsChange: (settings: Partial<ChatSettings>) => void;
    disabled?: boolean;
    onClose?: () => void;
}

export function SettingsPanel({
    settings,
    onSettingsChange,
    disabled = false,
    onClose,
}: SettingsPanelProps) {
    return (
        <Card className="p-6 space-y-6 bg-gray-900/50 border-gray-800">
            {/* Header */}
            <div className="flex items-center justify-between gap-2 text-gray-100">
                <div className="flex items-center gap-2">
                    <Settings2 className="h-5 w-5 text-blue-400" />
                    <h2 className="text-lg font-semibold">Chat Settings</h2>
                </div>
                {/* Close button for mobile */}
                {onClose && (
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={onClose}
                        className="md:hidden h-8 w-8 text-gray-400 hover:text-gray-100 hover:bg-gray-800"
                    >
                        <X className="h-5 w-5" />
                    </Button>
                )}
            </div>

            <Separator className="bg-gray-800" />

            {/* Model Selection */}
            <div className="space-y-3">
                <Label className="flex items-center gap-2 text-gray-200">
                    <Hash className="h-4 w-4 text-purple-400" />
                    Model
                </Label>
                <div className="flex gap-2">
                    {['gemini-2.5-flash', 'gemini-2.5-pro'].map((model) => (
                        <Badge
                            key={model}
                            variant={settings.model === model ? 'default' : 'outline'}
                            className={cn(
                                'cursor-pointer transition-all',
                                settings.model === model
                                    ? 'bg-blue-600 hover:bg-blue-700 text-white border-blue-600'
                                    : 'bg-gray-800 hover:bg-gray-700 text-gray-300 border-gray-700'
                            )}
                            onClick={() => !disabled && onSettingsChange({ model })}
                        >
                            {model.includes('pro') ? '⚡ Pro' : '🚀 Flash'}
                        </Badge>
                    ))}
                </div>
            </div>

            {/* Temperature */}
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <Label className="flex items-center gap-2 text-gray-200">
                        <Thermometer className="h-4 w-4 text-orange-400" />
                        Temperature
                    </Label>
                    <span className="text-sm text-blue-400 font-mono">
                        {settings.temperature.toFixed(2)}
                    </span>
                </div>
                <Slider
                    value={[settings.temperature]}
                    onValueChange={([value]) =>
                        !disabled && onSettingsChange({ temperature: value })
                    }
                    min={0}
                    max={2}
                    step={0.1}
                    disabled={disabled}
                    className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-500">
                    <span>🎯 Precise</span>
                    <span>🎨 Creative</span>
                </div>
            </div>

            {/* Max Tokens */}
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <Label className="text-gray-200">Max Tokens</Label>
                    <span className="text-sm text-blue-400 font-mono">
                        {settings.maxTokens}
                    </span>
                </div>
                <Slider
                    value={[settings.maxTokens]}
                    onValueChange={([value]) =>
                        !disabled && onSettingsChange({ maxTokens: value })
                    }
                    min={100}
                    max={8192}
                    step={100}
                    disabled={disabled}
                    className="w-full"
                />
            </div>

            <Separator className="bg-gray-800" />

            {/* Thinking Mode Settings */}
            <div className="space-y-4">
                <div className="flex items-center gap-2">
                    <Lightbulb className="h-4 w-4 text-amber-400" />
                    <h3 className="font-medium text-gray-100">Thinking Mode</h3>
                </div>

                {/* Include Thoughts Toggle */}
                <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                        <Label className="text-gray-200">Show Thinking Process</Label>
                        <p className="text-xs text-gray-500">
                            Display AI's reasoning steps
                        </p>
                    </div>
                    <Switch
                        checked={settings.includeThoughts}
                        onCheckedChange={(includeThoughts) =>
                            !disabled && onSettingsChange({ includeThoughts })
                        }
                        disabled={disabled}
                    />
                </div>

                {/* Thinking Budget */}
                {settings.includeThoughts && (
                    <div className="space-y-3 pl-4 border-l-2 border-amber-500/30">
                        <div className="flex items-center justify-between">
                            <Label className="text-gray-200 text-xs">Thinking Budget</Label>
                            <span className="text-sm text-amber-400 font-mono">
                                {settings.thinkingBudget === -1
                                    ? '✨ Dynamic'
                                    : settings.thinkingBudget === 0
                                        ? '⊗ Disabled'
                                        : `${settings.thinkingBudget} tokens`}
                            </span>
                        </div>
                        <Slider
                            value={[
                                settings.thinkingBudget === -1 ? 0 : settings.thinkingBudget,
                            ]}
                            onValueChange={([value]) =>
                                !disabled && onSettingsChange({ thinkingBudget: value })
                            }
                            min={0}
                            max={8192}
                            step={128}
                            disabled={disabled}
                            className="w-full"
                        />
                        <div className="flex gap-2">
                            <Badge
                                variant={settings.thinkingBudget === 0 ? 'default' : 'outline'}
                                className={cn(
                                    "cursor-pointer text-xs transition-colors",
                                    settings.thinkingBudget === 0
                                        ? "bg-red-600 hover:bg-red-700 text-white border-red-500"
                                        : "bg-gray-800 hover:bg-gray-700 text-gray-300 border-gray-700"
                                )}
                                onClick={() =>
                                    !disabled && onSettingsChange({ thinkingBudget: 0 })
                                }
                            >
                                Off
                            </Badge>
                            <Badge
                                variant={
                                    settings.thinkingBudget === -1 ? 'default' : 'outline'
                                }
                                className={cn(
                                    "cursor-pointer text-xs transition-colors",
                                    settings.thinkingBudget === -1
                                        ? "bg-amber-600 hover:bg-amber-700 text-white border-amber-500"
                                        : "bg-gray-800 hover:bg-gray-700 text-gray-300 border-gray-700"
                                )}
                                onClick={() =>
                                    !disabled && onSettingsChange({ thinkingBudget: -1 })
                                }
                            >
                                Dynamic
                            </Badge>
                        </div>
                    </div>
                )}
            </div>

            <Separator className="bg-gray-800" />

            {/* System Instruction */}
            <div className="space-y-2">
                <Label className="text-gray-200">System Instruction</Label>
                <textarea
                    value={settings.systemInstruction}
                    onChange={(e) =>
                        !disabled &&
                        onSettingsChange({ systemInstruction: e.target.value })
                    }
                    placeholder="You are a helpful AI assistant..."
                    disabled={disabled}
                    rows={3}
                    className="w-full resize-none rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-gray-100 placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
                />
            </div>
        </Card>
    );
}
