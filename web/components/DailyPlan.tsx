"use client";
import { useState, useEffect } from "react";
import { Task, checkIn } from "../lib/api";
import { Clock, Check, SkipForward, Sparkles, Zap, Bell, CheckCircle2 } from 'lucide-react';
import { Button } from './ui/button';
import { motion, AnimatePresence } from 'motion/react';
import { format, parseISO, isToday, isSameDay } from 'date-fns';

export default function DailyPlan({ plan, userId }: { plan: any, userId: string }) {
    const [tasks, setTasks] = useState<Task[]>(plan.tasks || []);
    const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set(
        plan.tasks.filter((t: Task) => t.status === 'done').map((t: Task) => t.id)
    ));
    const [showSkipReason, setShowSkipReason] = useState<string | null>(null);

    // Sync tasks
    useEffect(() => {
        setTasks(plan.tasks || []);
        setCompletedTasks(new Set(
            plan.tasks.filter((t: Task) => t.status === 'done').map((t: Task) => t.id)
        ));
    }, [plan]);

    // Notifications Logic
    useEffect(() => {
        if (typeof window !== 'undefined' && 'Notification' in window) {
            if (Notification.permission !== 'granted') {
                Notification.requestPermission();
            }
        }

        const checkAndNotify = () => {
            if (Notification.permission === 'granted') {
                const todayTasks = tasks.filter(t => {
                    if (!t.date) return false;
                    try {
                        return isToday(parseISO(t.date)) && t.status === 'todo';
                    } catch { return false; }
                });

                if (todayTasks.length > 0) {
                    new Notification("TaskPilot Reminder", {
                        body: `You have ${todayTasks.length} tasks due today! Stay focused.`,
                        icon: '/favicon.ico'
                    });
                }
            }
        };

        // Immediate check on mount/update if tasks exist
        if (tasks.length > 0) {
            checkAndNotify();
        }

        // Hourly check
        const interval = setInterval(checkAndNotify, 3600000); // 1 hour
        return () => clearInterval(interval);
    }, [tasks]);


    const handleComplete = async (taskId: string) => {
        setCompletedTasks(prev => new Set(prev).add(taskId));
        setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: 'done' as const } : t));

        try {
            await checkIn(userId, taskId, "done");
        } catch (err) {
            console.error(err);
        }
    };

    const handleSkip = (taskId: string) => {
        setShowSkipReason(showSkipReason === taskId ? null : taskId);
    };

    const [isRescheduling, setIsRescheduling] = useState(false);

    const handleSkipReason = async (taskId: string, reason: string) => {
        setShowSkipReason(null);
        setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: 'skipped' as const, reason } : t));

        setIsRescheduling(true);

        try {
            await checkIn(userId, taskId, "skipped", reason);
            // Mock re-plan delay
            setTimeout(() => setIsRescheduling(false), 2000);
        } catch (err) {
            console.error(err);
            setIsRescheduling(false);
        }
    };

    const skipReasons = ['Too tired', 'No time', 'Not a priority today', 'Need more info'];

    // Group by Date
    const groupedTasks: Record<string, Task[]> = {};

    // Sort tasks by date/day
    const sortedTasks = [...tasks].sort((a, b) => {
        if (a.date && b.date) return a.date.localeCompare(b.date);
        return a.day - b.day;
    });

    sortedTasks.forEach(t => {
        const key = t.date ? t.date : `Day ${t.day}`;
        if (!groupedTasks[key]) groupedTasks[key] = [];
        groupedTasks[key].push(t);
    });

    return (
        <div className="max-w-4xl mx-auto px-6 py-8 relative">
            <AnimatePresence>
                {isRescheduling && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm"
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white rounded-2xl p-8 shadow-2xl border border-violet-100 max-w-sm w-full text-center"
                        >
                            <div className="w-16 h-16 bg-violet-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                                <Sparkles className="w-8 h-8 text-violet-600" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Rescheduling...</h3>
                            <p className="text-gray-500">Adapting your plan to keep you on track without burnout.</p>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-3xl text-gray-900 mb-2 font-bold">Flight Plan</h2>
                    <p className="text-gray-600">Your AI-optimized schedule</p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="px-4 py-2 rounded-full bg-gradient-to-r from-violet-50 to-blue-50 border border-violet-100 flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-violet-600" />
                        <span className="text-sm text-violet-700">AI-optimized</span>
                    </div>
                    <div className="p-2 rounded-full bg-gray-50 border border-gray-200 text-gray-400">
                        <Bell className="w-4 h-4" />
                    </div>
                </div>
            </div>

            <div className="space-y-12 pb-20">
                {Object.entries(groupedTasks).map(([dateKey, dayTasks]) => {
                    let label = dateKey;
                    let isTodayDate = false;
                    try {
                        if (dateKey.includes("-")) {
                            const dateObj = parseISO(dateKey);
                            label = format(dateObj, 'EEEE, MMMM do');
                            if (isToday(dateObj)) {
                                label += " (Today)";
                                isTodayDate = true;
                            }
                        }
                    } catch (e) { }

                    return (
                        <div key={dateKey} className="transition-opacity">
                            <h3 className={`text-xl font-semibold mb-4 flex items-center gap-2 sticky top-20 bg-white/95 backdrop-blur-md py-3 z-10 w-full border-b ${isTodayDate ? 'text-violet-700 border-violet-100' : 'text-gray-800 border-transparent'}`}>
                                {label}
                                {isTodayDate && <span className="bg-violet-600 text-white text-xs px-2 py-0.5 rounded-full">ACTIVE</span>}
                            </h3>

                            <div className="space-y-3">
                                {dayTasks.map((task, i) => (
                                    <motion.div
                                        key={task.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.05 }}
                                        className={`relative border rounded-2xl p-5 transition-all bg-white border-gray-200 hover:shadow-md hover:border-violet-200 ${completedTasks.has(task.id) ? 'opacity-60 bg-gray-50' : ''
                                            }`}
                                    >
                                        <div className={`absolute top-5 left-0 w-1 h-12 rounded-r-full ${completedTasks.has(task.id) ? 'bg-gray-300' : 'bg-gradient-to-b from-violet-500 to-blue-500'}`} />

                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex-1 ml-3">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <Clock className="w-4 h-4 text-gray-500" />
                                                    <span className="text-sm text-gray-600">{task.estimated_min} min</span>
                                                    <span className="text-gray-300">•</span>
                                                    <span className="inline-flex items-center gap-1 text-xs text-violet-600">
                                                        <Zap className="w-3 h-3" /> Priority
                                                    </span>
                                                </div>
                                                <h3 className={`text-lg text-gray-900 mb-1 font-medium ${completedTasks.has(task.id) ? 'line-through text-gray-500' : ''}`}>
                                                    {task.title}
                                                </h3>
                                            </div>

                                            <div className="flex items-center gap-2 flex-shrink-0">
                                                {task.status !== 'done' && task.status !== 'skipped' && (
                                                    <>
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => handleSkip(task.id)}
                                                            className="rounded-lg border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50"
                                                        >
                                                            <SkipForward className="w-4 h-4 mr-1" />
                                                            Skip
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            onClick={() => handleComplete(task.id)}
                                                            className="bg-violet-600 hover:bg-violet-700 text-white rounded-lg shadow-sm group"
                                                        >
                                                            <Check className="w-4 h-4 mr-1 group-hover:scale-110 transition-transform" />
                                                            Done
                                                        </Button>
                                                    </>
                                                )}
                                                {task.status === 'done' && (
                                                    <span className="text-green-600 text-sm font-medium flex items-center bg-green-50 px-3 py-1 rounded-full border border-green-100">
                                                        <CheckCircle2 className="w-4 h-4 mr-1" /> Done
                                                    </span>
                                                )}
                                                {task.status === 'skipped' && (
                                                    <span className="text-gray-500 text-sm font-medium bg-gray-100 px-3 py-1 rounded-full">
                                                        Skipped
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <AnimatePresence>
                                            {showSkipReason === task.id && (
                                                <motion.div
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    exit={{ opacity: 0, height: 0 }}
                                                    className="mt-4 pt-4 border-t border-gray-100 ml-3"
                                                >
                                                    <p className="text-sm text-gray-600 mb-3">Why are you skipping this?</p>
                                                    <div className="flex flex-wrap gap-2">
                                                        {skipReasons.map((reason) => (
                                                            <button
                                                                key={reason}
                                                                onClick={() => handleSkipReason(task.id, reason)}
                                                                className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 text-gray-600 hover:border-violet-400 hover:bg-violet-50 hover:text-violet-700 transition-all bg-white"
                                                            >
                                                                {reason}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
