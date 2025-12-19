"use client";
import { useState } from "react";
import { createGoal } from "../lib/api";

export default function GoalInput({ userId, onPlanCreated }: { userId: string, onPlanCreated: (plan: any) => void }) {
    const [goal, setGoal] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!goal.trim()) return;
        setLoading(true);
        try {
            const plan = await createGoal(userId, goal);
            onPlanCreated(plan);
            setGoal("");
        } catch (err) {
            console.error(err);
            alert("Failed to create plan");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="premium-card p-6 mb-8">
            <h2 className="text-xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                What's your goal?
            </h2>
            <form onSubmit={handleSubmit} className="flex gap-4">
                <input
                    type="text"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    placeholder="e.g. Prepare for React interview in 2 weeks..."
                    className="premium-input flex-1"
                    disabled={loading}
                />
                <button
                    type="submit"
                    disabled={loading}
                    className="premium-btn"
                >
                    {loading ? "Planning..." : "Create Plan"}
                </button>
            </form>
        </div>
    );
}
