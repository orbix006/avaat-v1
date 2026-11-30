'use client';

import React from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';

interface DashboardChartsProps {
  monthlyVisitors: any[];
  leadsThisMonth: any[];
  newUsersThisMonth: any[];
}

export function DashboardCharts({ monthlyVisitors, leadsThisMonth, newUsersThisMonth }: DashboardChartsProps) {
  const axisTick = { fill: '#6E685F', fontSize: 11 };
  const tooltipStyle = {
    backgroundColor: '#FFFFFF',
    borderColor: '#E6E0D6',
    borderRadius: '8px',
    boxShadow: '0 8px 20px -4px rgba(24, 22, 21, 0.08)',
    color: '#181615',
    fontSize: '12px',
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
      
      {/* Monthly Visitors - Area Chart */}
      <div className="bg-[#FFFFFF] border border-[#E6E0D6] rounded-xl p-6 shadow-[0_2px_10px_-2px_rgba(24,22,21,0.05)] lg:col-span-2">
        <div className="mb-6">
          <h3 className="font-cormorant text-xl font-bold text-[#181615]">Monthly Visitors (Last 6 Months)</h3>
          <p className="text-[10px] text-[#6E685F] uppercase tracking-wider mt-1 font-medium">Traffic and unique visits summary</p>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyVisitors} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="colorVisitors" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#A67C37" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#A67C37" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="4 4" stroke="#E6E0D6" opacity={1} vertical={false} />
              <XAxis dataKey="name" stroke="#6E685F" tick={axisTick} tickLine={false} axisLine={false} />
              <YAxis stroke="#6E685F" tick={axisTick} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip
                contentStyle={tooltipStyle}
                labelStyle={{ color: '#181615', fontWeight: 600 }}
                itemStyle={{ color: '#A67C37', fontWeight: 600 }}
              />
              <Area
                type="monotone"
                dataKey="visitors"
                stroke="#A67C37"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorVisitors)"
                activeDot={{ r: 5, fill: '#A67C37', stroke: '#FFFFFF', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Leads This Month - Line Chart */}
      <div className="bg-[#FFFFFF] border border-[#E6E0D6] rounded-xl p-6 shadow-[0_2px_10px_-2px_rgba(24,22,21,0.05)]">
        <div className="mb-6">
          <h3 className="font-cormorant text-xl font-bold text-[#181615]">Leads This Month</h3>
          <p className="text-[10px] text-[#6E685F] uppercase tracking-wider mt-1 font-medium">Inbound consultations daily progression</p>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={leadsThisMonth} margin={{ top: 5, right: 12, left: -12, bottom: 5 }}>
              <CartesianGrid strokeDasharray="4 4" stroke="#E6E0D6" opacity={1} vertical={false} />
              <XAxis dataKey="name" stroke="#6E685F" tick={{ fill: '#6E685F', fontSize: 10 }} tickLine={false} axisLine={false} />
              <YAxis stroke="#6E685F" tick={axisTick} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip
                contentStyle={tooltipStyle}
                labelStyle={{ color: '#181615', fontWeight: 600 }}
                itemStyle={{ color: '#A67C37', fontWeight: 600 }}
              />
              <Line
                type="monotone"
                dataKey="leads"
                stroke="#A67C37"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: '#FFFFFF', stroke: '#A67C37', strokeWidth: 2 }}
                activeDot={{ r: 5, fill: '#A67C37', stroke: '#FFFFFF', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* New Users This Month - Bar Chart */}
      <div className="bg-[#FFFFFF] border border-[#E6E0D6] rounded-xl p-6 shadow-[0_2px_10px_-2px_rgba(24,22,21,0.05)]">
        <div className="mb-6">
          <h3 className="font-cormorant text-xl font-bold text-[#181615]">New Users This Month</h3>
          <p className="text-[10px] text-[#6E685F] uppercase tracking-wider mt-1 font-medium">Registered profile acquisitions daily progression</p>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={newUsersThisMonth} margin={{ top: 5, right: 12, left: -12, bottom: 5 }}>
              <defs>
                <linearGradient id="brassBarGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#181615" stopOpacity={0.9} />
                  <stop offset="100%" stopColor="#6E685F" stopOpacity={0.7} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="4 4" stroke="#E6E0D6" opacity={1} vertical={false} />
              <XAxis dataKey="name" stroke="#6E685F" tick={{ fill: '#6E685F', fontSize: 10 }} tickLine={false} axisLine={false} />
              <YAxis stroke="#6E685F" tick={axisTick} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip
                contentStyle={tooltipStyle}
                labelStyle={{ color: '#181615', fontWeight: 600 }}
                itemStyle={{ color: '#181615', fontWeight: 600 }}
              />
              <Bar dataKey="users" fill="url(#brassBarGradient)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
}
