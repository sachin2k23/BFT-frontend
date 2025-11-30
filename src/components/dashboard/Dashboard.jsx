import React, { useState, useEffect } from "react";
import "./Dashboard.css";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/api"; // <-- backend client
import { Card, CardHeader, CardContent, CardTitle } from "../ui/Card";
import { Button } from "../ui/Button";
import { WeeklyCashFlowChart } from "./WeeklyCashFlowChart";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Receipt,
  Target,
  Upload,
  Plus,
} from "lucide-react";

// Format currency
const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(amount);

export const Dashboard = ({ onNavigate }) => {
  const { user } = useAuth();

  const [dailySummary, setDailySummary] = useState({
    totalSales: 0,
    totalExpenses: 0,
    profit: 0,
    totalInvestment: 0,
  });

  const [weeklyData, setWeeklyData] = useState([]);

  // Fetch backend transactions
  const fetchTransactionsFromBackend = async () => {
    try {
      const res = await api.get("/transactions/");
      const transactions = res.data || [];

      computeDailySummary(transactions);
      computeWeeklyCashFlow(transactions);
    } catch (err) {
      console.error("Failed loading dashboard data:", err);
    }
  };

  // Compute daily summary from backend data
  const computeDailySummary = (transactions) => {
    const today = new Date().toISOString().split("T")[0];

    const todays = transactions.filter((t) => t.date.startsWith(today));

    let totalSales = 0;
    let totalExpenses = 0;
    let totalInvestment = 0;

    todays.forEach((t) => {
      if (t.type === "sale") totalSales += t.amount;
      else if (t.type === "expense") totalExpenses += t.amount;
      else if (t.type === "investment") totalInvestment += t.amount;
    });

    const profit = totalSales - totalExpenses;

    setDailySummary({
      totalSales,
      totalExpenses,
      totalInvestment,
      profit,
    });
  };

  // Compute WEEKLY chart data
  const computeWeeklyCashFlow = (transactions) => {
    const today = new Date();
    const last7days = [];

    for (let i = 6; i >= 0; i++) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];

      const dayTx = transactions.filter((t) => t.date.startsWith(dateStr));

      let income = 0;
      let expense = 0;

      dayTx.forEach((t) => {
        if (t.type === "sale") income += t.amount;
        if (t.type === "expense" || t.type === "investment")
          expense += t.amount;
      });

      last7days.push({
        date: dateStr,
        income,
        expense,
      });
    }

    setWeeklyData(last7days);
  };

  // On load, fetch backend data
  useEffect(() => {
    if (user) fetchTransactionsFromBackend();
  }, [user]);

  const summaryCards = [
    {
      title: "Today's Sales",
      value: formatCurrency(dailySummary.totalSales),
      icon: DollarSign,
      iconClass: "green",
    },
    {
      title: "Today's Expenses",
      value: formatCurrency(dailySummary.totalExpenses),
      icon: TrendingDown,
      iconClass: "red",
    },
    {
      title: "Today's Profit",
      value: formatCurrency(dailySummary.profit),
      icon: dailySummary.profit >= 0 ? TrendingUp : TrendingDown,
      iconClass: dailySummary.profit >= 0 ? "green" : "red",
    },
    {
      title: "Today's Investment",
      value: formatCurrency(dailySummary.totalInvestment),
      icon: Target,
      iconClass: "blue",
    },
  ];

  const quickActions = [
    {
      title: "Upload Bill",
      description: "Upload and extract bill data",
      icon: Upload,
      action: () => onNavigate("bills"),
      className: "blue",
    },
    {
      title: "Add Expense",
      description: "Quick expense entry",
      icon: Receipt,
      action: () => onNavigate("transactions"),
      className: "red",
    },
    {
      title: "Set Goal",
      description: "Define financial goals",
      icon: Target,
      action: () => onNavigate("goals"),
      className: "green",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="dashboard-welcome">
        <h1 className="dashboard-title">Dashboard</h1>
        <p className="dashboard-subtitle">
          Welcome back, {user?.name}! Here's your business overview.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {summaryCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <Card key={index}>
              <div className="summary-card">
                <div className="summary-card-content">
                  <div className="summary-card-info">
                    <h3>{card.title}</h3>
                    <p>{card.value}</p>
                  </div>
                  <div className={`summary-card-icon ${card.iconClass}`}>
                    <Icon style={{ width: "1.5rem", height: "1.5rem" }} />
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions + Weekly Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="quick-actions">
                {quickActions.map((action, index) => (
                  <Button
                    key={index}
                    onClick={action.action}
                    className={`quick-action-btn ${action.className}`}
                  >
                    <action.icon
                      style={{ width: "1.25rem", height: "1.25rem" }}
                    />
                    <div className="quick-action-content">
                      <div className="quick-action-title">{action.title}</div>
                      <div className="quick-action-desc">
                        {action.description}
                      </div>
                    </div>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div style={{ gridColumn: "span 2" }}>
          <Card>
            <CardHeader>
              <CardTitle>Weekly Cash Flow Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <WeeklyCashFlowChart data={weeklyData} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
