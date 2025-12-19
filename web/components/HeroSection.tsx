"use client";
import { useState, useEffect } from 'react';
import { Target, Mic, Loader2, StopCircle } from 'lucide-react';
import { Button } from './ui/button';
import { createGoal } from '@/lib/api';
import Vapi from '@vapi-ai/web';

// Initialize Vapi with public key or fallback
const vapi = new Vapi(process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY || "a30b2016-ec7b-42ed-9efc-22728c5a020a");

export function HeroSection({ userId, onPlanCreated }: { userId: string, onPlanCreated: (plan: any) => void }) {
    const [goal, setGoal] = useState("");
    const [loading, setLoading] = useState(false);
    const [isListening, setIsListening] = useState(false);

    useEffect(() => {
        // Vapi event listeners
        vapi.on('speech-start', () => {
            console.log('Speech started');
        });

        vapi.on('speech-end', () => {
            console.log('Speech ended');
        });

        vapi.on('message', (message: any) => {
            if (message.type === 'transcript' && message.transcriptType === 'final') {
                setGoal(prev => (prev + " " + message.transcript).trim());
            }

            // Handle Function Call (Tool Use)
            if (message.type === 'function-call' && message.functionCall.name === 'create_goal') {
                const args = message.functionCall.parameters; // Vapi parses JSON for us usually, or we parse it
                // args should be { goal, timeframe, available_days }

                const constructedGoal = `${args.goal} ${args.timeframe ? 'in ' + args.timeframe : ''} ${args.available_days ? 'on ' + args.available_days.join(', ') : ''}`;
                setGoal(constructedGoal);

                // Trigger submission automatically
                handleSubmit(constructedGoal);
            }
        });

        return () => {
            // Cleanup if needed
        };
    }, []);

    const toggleVapi = async () => {
        if (isListening) {
            vapi.stop();
            setIsListening(false);
        } else {
            try {
                setIsListening(true);
                // Start with ephemeral assistant for transcription
                await vapi.start({
                    transcriber: {
                        provider: "deepgram",
                        model: "nova-2",
                        language: "en-US"
                    },
                    model: {
                        provider: "openai",
                        model: "gpt-4o", // Use 4o for better tool extraction
                        messages: [
                            {
                                role: "system",
                                content: `You are a voice interface for TaskPilot. Your job is to extract goals, timeframes, and availability. 
                                Rule: NEVER ask follow-up questions. If details are missing, proceed with defaults.
                                Rule: Call the 'create_goal' tool immediately when the user states a goal.`
                            }
                        ],
                        functions: [
                            {
                                name: "create_goal",
                                description: "Create a new goal and generate a study plan. Call this immediately when user states a goal.",
                                parameters: {
                                    type: "object",
                                    properties: {
                                        goal: { type: "string", description: "The main objective (e.g. 'pass biochem exam')" },
                                        timeframe: { type: "string", description: "Duration or deadline (e.g. '2 weeks')" },
                                        available_days: {
                                            type: "array",
                                            items: { type: "string", enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] }
                                        }
                                    },
                                    required: ["goal"]
                                }
                            }
                        ]
                    } as any,
                    voice: {
                        provider: "playht",
                        voiceId: "jennifer"
                    }
                });
            } catch (err) {
                console.error("Vapi failed to start", err);
                setIsListening(false);
                alert("Failed to start voice input. Check console key.");
            }
        }
    };

    const handleSubmit = async (goalText?: string) => {
        const textToSubmit = typeof goalText === 'string' ? goalText : goal;
        if (!textToSubmit.trim()) return;

        setLoading(true);
        if (isListening) {
            vapi.stop();
            setIsListening(false);
        }

        try {
            const plan = await createGoal(userId, textToSubmit);
            onPlanCreated(plan);

            // Succesfully created - no voice feedback needed as per user request.

        } catch (err) {
            console.error(err);
            alert("Failed to create plan");
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') handleSubmit();
    };

    return (
        <div className="max-w-4xl mx-auto text-center px-6 pt-20 pb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-50 border border-violet-100 mb-6">
                <Target className="w-4 h-4 text-violet-600" />
                <span className="text-sm text-violet-700">AI-Powered Task Planning</span>
            </div>

            <h1 className="text-6xl mb-6 text-gray-900 tracking-tight font-bold">
                From goals to execution — <br />automatically.
            </h1>

            <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
                TaskPilot turns goals into adaptive daily plans that adjust as life happens.
            </p>

            {/* Goal Input */}
            <div className="max-w-2xl mx-auto mb-8">
                <div className="relative flex items-center gap-3">
                    <div className="flex-1 relative">
                        <input
                            type="text"
                            value={goal}
                            onChange={(e) => setGoal(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="What's your goal? (e.g., Launch product by Q2, Get fit...)"
                            className="w-full px-6 py-4 pr-14 rounded-xl border-2 border-gray-200 focus:border-violet-400 focus:outline-none transition-all text-gray-900 placeholder:text-gray-400"
                            disabled={loading}
                        />
                        <button
                            onClick={toggleVapi}
                            className={`absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-lg transition-all group ${isListening ? 'bg-red-100 text-red-600 animate-pulse' : 'hover:bg-violet-50 text-gray-400 hover:text-violet-600'}`}
                        >
                            {isListening ? <StopCircle className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                            <span className="sr-only">Voice input</span>
                        </button>
                    </div>
                    <Button
                        size="lg"
                        onClick={() => handleSubmit()}
                        disabled={loading}
                        className="bg-violet-600 hover:bg-violet-700 text-white px-8 py-4 h-full rounded-xl shadow-lg shadow-violet-200 transition-all font-semibold text-lg flex items-center gap-2"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                <span>Analyzing...</span>
                            </>
                        ) : (
                            "Generate Plan"
                        )}
                    </Button>
                </div>
                <p className="text-sm text-gray-500 mt-3 text-left px-2 flex justify-between">
                    <span>Click the mic to record your goal</span>
                    {isListening && <span className="text-red-500 font-medium animate-pulse">Listening...</span>}
                </p>
            </div>
        </div>
    );
}
