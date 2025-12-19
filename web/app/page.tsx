"use client";
import { useState, useEffect } from "react";
import { getPlan, Plan } from "@/lib/api";
import { HeroSection } from "@/components/HeroSection";
import DailyPlan from "@/components/DailyPlan";

export default function Home() {
  const [plan, setPlan] = useState<Plan | null>(null);
  const [userId] = useState("u1"); // Hardcoded user for MVP

  useEffect(() => {
    // Check if plan exists
    getPlan(userId).then(setPlan).catch(() => { });
  }, [userId]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-gray-50 to-violet-50/30 text-gray-900">
      {/* Navigation */}
      <nav className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center">
              <span className="text-white text-sm font-bold">T</span>
            </div>
            <span className="text-xl font-bold text-foreground">TaskPilot</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 bg-violet-50 rounded-full border border-violet-100">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-xs text-violet-700 font-medium">System Online</span>
          </div>
        </div>
      </nav>

      <main>
        {!plan ? (
          <HeroSection userId={userId} onPlanCreated={setPlan} />
        ) : (
          <div className="py-12">
            <div className="max-w-6xl mx-auto px-6">
              <div className="flex justify-between items-center mb-6">
                <div></div>
                <button
                  onClick={() => setPlan(null)}
                  className="text-sm text-gray-400 hover:text-gray-600 underline"
                >
                  Reset Goal
                </button>
              </div>
              <div className="rounded-3xl bg-white/60 backdrop-blur-sm border-2 border-border shadow-2xl shadow-violet-100/50 overflow-hidden">
                <DailyPlan plan={plan} userId={userId} />
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-gray-200 py-12 px-6 mt-auto">
        <div className="max-w-7xl mx-auto text-center text-sm text-gray-500">
          © 2025 TaskPilot. Built for judges, builders, and professionals who execute.
        </div>
      </footer>
    </div>
  );
}
