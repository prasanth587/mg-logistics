import React from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "./ui/card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

// Trip trends data for the last 6 months
const tripTrendsData = [
  { month: "Jan", trips: 65 },
  { month: "Feb", trips: 78 },
  { month: "Mar", trips: 85 },
  { month: "Apr", trips: 92 },
  { month: "May", trips: 88 },
  { month: "Jun", trips: 95 },
];

// Trip status distribution data
const tripStatusData = [
  { status: "Completed", value: 0, color: "#22c55e" },
  { status: "In Progress", value: 0, color: "#3b82f6" },
  { status: "Pending", value: 10, color: "#f59e0b" },
];

// Total trips for percentage calculation
const totalTrips = tripStatusData.reduce((sum, item) => sum + item.value, 0);

export function AnalyticsOverview() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Analytics Overview - Line Chart */}
      <Card className="glass-card border-0 shadow-xl">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-semibold text-slate-700">
            Analytics Overview
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Trip trends over the last 6 months
          </p>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={tripTrendsData}
                margin={{
                  top: 20,
                  right: 30,
                  left: 0,
                  bottom: 20,
                }}
              >
                <CartesianGrid 
                  strokeDasharray="3 3" 
                  stroke="#e5e7eb" 
                  strokeOpacity={0.3}
                />
                <XAxis 
                  dataKey="month" 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 100]}
                />
                <Line
                  type="monotone"
                  dataKey="trips"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  dot={{
                    fill: "#3b82f6",
                    strokeWidth: 2,
                    stroke: "#ffffff",
                    r: 4,
                  }}
                  activeDot={{
                    r: 6,
                    fill: "#3b82f6",
                    stroke: "#ffffff",
                    strokeWidth: 2,
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Trip Status - Donut Chart */}
      <Card className="glass-card border-0 shadow-xl">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-semibold text-slate-700">
            Trip Status
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Distribution breakdown
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between h-64">
            {/* Donut Chart */}
            <div className="flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={tripStatusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    startAngle={90}
                    endAngle={450}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {tripStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Legend */}
            <div className="flex flex-col space-y-4 ml-6">
              {tripStatusData.map((item, index) => (
                <div key={index} className="flex items-center justify-between min-w-[120px]">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm text-slate-600">{item.status}</span>
                  </div>
                  <span className="text-sm font-medium text-slate-800">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}