const API_URL = "http://localhost:8000";

export interface Task {
    id: string;
    day: number;
    title: string;
    estimated_min: number;
    status: "todo" | "done" | "skipped";
    reason?: string;
    date?: string;
}

export interface Plan {
    id: string;
    goal_id: string;
    tasks: Task[];
}

export async function createGoal(userId: string, text: string): Promise<Plan> {
    const res = await fetch(`${API_URL}/goals`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: userId, text }),
    });
    if (!res.ok) throw new Error("Failed to create goal");
    return res.json();
}

export async function getPlan(userId: string): Promise<Plan | null> {
    const res = await fetch(`${API_URL}/plan?user_id=${userId}`);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error("Failed to fetch plan");
    return res.json();
}

export async function checkIn(userId: string, taskId: string, status: string, reason?: string) {
    const res = await fetch(`${API_URL}/checkin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: userId, task_id: taskId, status, reason }),
    });
    if (!res.ok) throw new Error("Failed to check in");
    return res.json();
}
