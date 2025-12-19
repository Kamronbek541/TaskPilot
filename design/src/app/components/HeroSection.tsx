import { Target, Mic } from 'lucide-react';
import { Button } from './ui/button';

export function HeroSection() {
  return (
    <div className="max-w-4xl mx-auto text-center px-6 pt-20 pb-16">
      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-50 border border-violet-100 mb-6">
        <Target className="w-4 h-4 text-violet-600" />
        <span className="text-sm text-violet-700">AI-Powered Task Planning</span>
      </div>
      
      <h1 className="text-6xl mb-6 text-gray-900 tracking-tight">
        From goals to execution — <br />automatically.
      </h1>
      
      <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
        TaskPilot turns goals into adaptive daily plans that adjust as life happens.
      </p>
      
      {/* Goal Input with Voice Memo */}
      <div className="max-w-2xl mx-auto mb-8">
        <div className="relative flex items-center gap-3">
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="What's your goal? (e.g., Launch product by Q2, Get fit...)"
              className="w-full px-6 py-4 pr-14 rounded-xl border-2 border-gray-200 focus:border-violet-400 focus:outline-none transition-all text-gray-900 placeholder:text-gray-400"
            />
            <button className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-lg hover:bg-violet-50 text-gray-400 hover:text-violet-600 transition-all group">
              <Mic className="w-5 h-5" />
              <span className="sr-only">Voice input</span>
            </button>
          </div>
          <Button 
            size="lg"
            className="bg-violet-600 hover:bg-violet-700 text-white px-8 py-4 rounded-xl shadow-lg shadow-violet-200 transition-all"
          >
            Generate Plan
          </Button>
        </div>
        <p className="text-sm text-gray-500 mt-3 text-left px-2">
          Click the mic to record your goal or type it out
        </p>
      </div>
    </div>
  );
}