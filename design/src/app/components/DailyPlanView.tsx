import { useState } from 'react';
import { Clock, Check, SkipForward, Sparkles, ChevronDown, Zap, Brain } from 'lucide-react';
import { Button } from './ui/button';
import { motion, AnimatePresence } from 'motion/react';

interface Task {
  id: string;
  title: string;
  priority: 'high' | 'medium' | 'low';
  duration: string;
  aiGenerated?: boolean;
}

const tasks: Task[] = [
  {
    id: '1',
    title: 'Review Q1 budget proposal',
    priority: 'high',
    duration: '45 min',
    aiGenerated: true,
  },
  {
    id: '2',
    title: 'Brainstorm marketing campaign ideas',
    priority: 'high',
    duration: '1 hr',
  },
  {
    id: '3',
    title: 'Team sync meeting',
    priority: 'medium',
    duration: '30 min',
  },
  {
    id: '4',
    title: 'Draft client proposal',
    priority: 'high',
    duration: '1.5 hr',
  },
  {
    id: '5',
    title: 'Review analytics report',
    priority: 'low',
    duration: '20 min',
  },
];

const skipReasons = [
  'Too tired',
  'No time',
  'Not a priority today',
  'Need more info',
];

export function DailyPlanView() {
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set());
  const [showSkipReason, setShowSkipReason] = useState<string | null>(null);

  const handleComplete = (taskId: string) => {
    setCompletedTasks(prev => new Set(prev).add(taskId));
    setTimeout(() => {
      setCompletedTasks(prev => {
        const newSet = new Set(prev);
        newSet.delete(taskId);
        return newSet;
      });
    }, 1500);
  };

  const handleSkip = (taskId: string) => {
    setShowSkipReason(showSkipReason === taskId ? null : taskId);
  };

  const handleSkipReason = (taskId: string, reason: string) => {
    console.log(`Task ${taskId} skipped: ${reason}`);
    setShowSkipReason(null);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'border-violet-200 bg-violet-50';
      case 'medium':
        return 'border-blue-200 bg-blue-50';
      case 'low':
        return 'border-gray-200 bg-gray-50';
      default:
        return 'border-gray-200 bg-gray-50';
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-16">
      {/* Header with AI Indicator */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-3xl text-gray-900 mb-2">Today's Plan</h2>
            <p className="text-gray-600">Friday, December 19</p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-violet-50 to-blue-50 border border-violet-100">
            <Sparkles className="w-4 h-4 text-violet-600" />
            <span className="text-sm text-violet-700">AI-optimized</span>
          </div>
        </div>
        
        {/* AI Adaptation Notice */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-3 p-4 rounded-xl bg-gradient-to-r from-violet-50 to-blue-50 border border-violet-100"
        >
          <Brain className="w-5 h-5 text-violet-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm text-gray-700">
              <span className="text-violet-700">Plan updated:</span> Added 15-minute buffer after lunch based on your energy patterns
            </p>
          </div>
        </motion.div>
      </div>

      {/* Task Cards */}
      <div className="space-y-3">
        {tasks.map((task, index) => (
          <motion.div
            key={task.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`relative border-2 rounded-2xl p-5 transition-all ${getPriorityColor(task.priority)} ${
              completedTasks.has(task.id) ? 'opacity-50 scale-[0.98]' : 'hover:shadow-md'
            }`}
          >
            {/* Priority Indicator */}
            <div className="absolute top-5 left-0 w-1 h-12 rounded-r-full bg-gradient-to-b from-violet-500 to-blue-500" />
            
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 ml-3">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-600">{task.duration}</span>
                  {task.aiGenerated && (
                    <>
                      <span className="text-gray-400">•</span>
                      <span className="inline-flex items-center gap-1 text-xs text-violet-600">
                        <Zap className="w-3 h-3" />
                        AI scheduled
                      </span>
                    </>
                  )}
                </div>
                <h3 className="text-lg text-gray-900 mb-1">{task.title}</h3>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleSkip(task.id)}
                  className="rounded-lg border-gray-300 hover:border-gray-400 hover:bg-gray-50 transition-all"
                >
                  <SkipForward className="w-4 h-4 mr-1" />
                  Skip
                </Button>
                <Button
                  size="sm"
                  onClick={() => handleComplete(task.id)}
                  className="bg-violet-600 hover:bg-violet-700 text-white rounded-lg shadow-sm transition-all"
                >
                  <Check className="w-4 h-4 mr-1" />
                  Done
                </Button>
              </div>
            </div>

            {/* Skip Reason Selector */}
            <AnimatePresence>
              {showSkipReason === task.id && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 pt-4 border-t border-gray-200 ml-3"
                >
                  <p className="text-sm text-gray-600 mb-3">Why are you skipping this?</p>
                  <div className="flex flex-wrap gap-2">
                    {skipReasons.map((reason) => (
                      <button
                        key={reason}
                        onClick={() => handleSkipReason(task.id, reason)}
                        className="px-3 py-1.5 text-sm rounded-lg border border-gray-300 hover:border-violet-400 hover:bg-violet-50 hover:text-violet-700 transition-all"
                      >
                        {reason}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Completion Overlay */}
            {completedTasks.has(task.id) && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute inset-0 flex items-center justify-center bg-white/80 rounded-2xl"
              >
                <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-green-100 border-2 border-green-300">
                  <Check className="w-5 h-5 text-green-700" />
                  <span className="text-green-700">Completed!</span>
                </div>
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>

      {/* AI Suggestion */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="mt-6 flex items-center gap-3 p-4 rounded-xl bg-white border-2 border-dashed border-violet-200"
      >
        <Sparkles className="w-5 h-5 text-violet-600 flex-shrink-0" />
        <p className="text-sm text-gray-700">
          You're ahead of schedule. I can add "Prepare for Monday's presentation" at 4:00 PM.
        </p>
        <Button
          size="sm"
          variant="ghost"
          className="ml-auto text-violet-600 hover:text-violet-700 hover:bg-violet-50"
        >
          Add it
        </Button>
      </motion.div>
    </div>
  );
}