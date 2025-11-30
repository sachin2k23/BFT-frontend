import React, { useState, useEffect } from "react";
import api from "../../api/api";
import "./GoalManager.css";
import { useAuth } from "../../context/AuthContext";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/Card";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { Plus, Target, Calendar } from "lucide-react";

export const GoalManager = () => {
  const { user } = useAuth();

  const [goals, setGoals] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    type: "sales",
    target_amount: "",
    deadline: "",
  });

  const loadGoals = async () => {
    try {
      const res = await api.get("/goals/");
      setGoals(res.data);
    } catch (err) {
      console.error("Failed fetching goals:", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/goals/", formData);
      setShowForm(false);
      loadGoals();
    } catch (err) {
      console.error("Failed saving goal:", err);
    }
  };

  useEffect(() => {
    if (user) loadGoals();
  }, [user]);

  const goalTypes = [
    { value: "sales", label: "Sales Target" },
    { value: "profit", label: "Profit Target" },
    { value: "savings", label: "Savings Goal" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Goals</h1>
        <Button onClick={() => setShowForm(true)}>
          <Plus />
          New Goal
        </Button>
      </div>

      {/* FORM MODAL */}
      {showForm && (
        <div className="modal-overlay">
          <Card className="modal-content">
            <CardHeader>
              <CardTitle>Create Goal</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  label="Goal Title"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  required
                />

                <Select
                  label="Goal Type"
                  value={formData.type}
                  onChange={(e) =>
                    setFormData({ ...formData, type: e.target.value })
                  }
                  options={goalTypes}
                />

                <Input
                  type="number"
                  label="Target Amount"
                  value={formData.target_amount}
                  onChange={(e) =>
                    setFormData({ ...formData, target_amount: e.target.value })
                  }
                  required
                />

                <Input
                  type="date"
                  label="Deadline"
                  value={formData.deadline}
                  onChange={(e) =>
                    setFormData({ ...formData, deadline: e.target.value })
                  }
                  required
                />

                <div className="flex gap-4">
                  <Button type="submit" style={{ flex: 1 }}>
                    Save Goal
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    style={{ flex: 1 }}
                    onClick={() => setShowForm(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* GOALS LIST */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {goals.map((goal) => (
          <Card key={goal.id}>
            <CardHeader>
              <CardTitle>{goal.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p>
                <strong>Type:</strong> {goal.type}
              </p>
              <p>
                <strong>Target:</strong> ₹{goal.target_amount}
              </p>
              <p className="flex items-center gap-2">
                <Calendar size={16} /> {new Date(goal.deadline).toDateString()}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
