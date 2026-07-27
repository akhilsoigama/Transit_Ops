import React from 'react';
import { StatCard } from '../ui/StatCard';
import { Fuel, TrendingUp, DollarSign, Percent, BarChart3, PieChart } from 'lucide-react';
import type { Vehicle } from '../../types/user';

interface ReportsTabProps {
  vehicles: Vehicle[];
}

export const ReportsTab: React.FC<ReportsTabProps> = ({
  vehicles,
}) => {




  // 2. Dynamic Fleet Utilization
  const activeCount = vehicles.filter(v => v.status === 'On Trip').length;
  const totalNonRetired = vehicles.filter(v => v.status !== 'Retired').length;
  const fleetUtilization = totalNonRetired > 0 
    ? Math.round((activeCount / totalNonRetired) * 100) 
    : 81;



  // Top Costliest Vehicles data



  // Monthly Revenue mock data (for the vertical bar chart)
  const monthlyRevenueData = [
    { month: 'Jan', amount: 45000 },
    { month: 'Feb', amount: 52000 },
    { month: 'Mar', amount: 49000 },
    { month: 'Apr', amount: 58000 },
    { month: 'May', amount: 64000 },
    { month: 'Jun', amount: 71000 },
    { month: 'Jul', amount: 82000 },
  ];
  const maxMonthlyRevenue = Math.max(...monthlyRevenueData.map(d => d.amount), 1);

  return (
    <div className="space-y-8">
      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Fuel Efficiency"
          value={`10 km/l`}
          subtitle="Fleet average rate"
          icon={<Fuel className="w-4 h-4 text-orange" />}
          iconBg="bg-orange/10"
        />
        <StatCard
          title="Fleet Utilization"
          value={`${fleetUtilization}%`}
          subtitle="Active fleet duty rate"
          icon={<TrendingUp className="w-4 h-4 text-emerald-500" />}
          iconBg="bg-emerald-500/10"
        />
        <StatCard
          title="Operational Cost"
          value={`Rs. ${"2000"}`}
          subtitle="Total logs (Auto computed)"
          icon={<DollarSign className="w-4 h-4 text-amber-500" />}
          iconBg="bg-amber-500/10"
        />
        <StatCard
          title="Vehicle ROI"
          value={`${123}%`}
          subtitle="Estimated return rate"
          icon={<Percent className="w-4 h-4 text-blue-500" />}
          iconBg="bg-blue-500/10"
        />
      </div>

      {/* ROI Description Banner */}
      <div className="p-4 rounded-2xl border border-theme bg-card-theme text-xs font-bold text-secondary">
        Formula: <code className="text-orange font-mono">ROI = [ Est. Revenue - (Maintenance + Fuel) ] / Acquisition Cost</code>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Side: Monthly Revenue (Vertical Bar Chart) */}
        <div className="rounded-3xl p-6 neumorph-outset space-y-4">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-extrabold text-primary text-sm tracking-wider flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-orange" /> Monthly Revenue
            </h3>
            <span className="text-xs font-semibold text-secondary/80 tracking-wide">Year: 2026</span>
          </div>

          {/* Bar Chart Container with Background Grid Lines */}
          <div className="h-64 flex items-end justify-between gap-2 pt-6 px-2 relative">
            {/* Background Grid Lines */}
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-8 pt-6 z-0">
              <div className="w-full border-t border-theme/40 border-dashed"></div>
              <div className="w-full border-t border-theme/40 border-dashed"></div>
              <div className="w-full border-t border-theme/40 border-dashed"></div>
              <div className="w-full border-t border-theme/40 border-dashed"></div>
            </div>

            {monthlyRevenueData.map((d) => {
              const heightPct = (d.amount / maxMonthlyRevenue) * 100;
              return (
                <div key={d.month} className="flex-1 flex flex-col items-center group cursor-pointer relative z-10">
                  <div className="relative w-full flex flex-col items-center">
                    {/* Tooltip on hover */}
                    <span className="absolute -top-8 bg-[#1e1610] text-[#faf5e9] text-[11px] font-bold px-1.5 py-0.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity border border-white/5 shadow-md whitespace-nowrap tabular-nums z-25">
                      Rs. {d.amount.toLocaleString()}
                    </span>
                    <div
                      style={{ height: `${heightPct * 1.8}px` }} // Scale factor for presentation
                      className="w-full max-w-[36px] bg-gradient-to-t from-[#b84a14] to-[#e46d2e] rounded-t-lg transition-all duration-300 group-hover:brightness-115 shadow-md border-t border-white/10"
                    ></div>
                  </div>
                  <span className="text-xs font-semibold text-secondary/80 tracking-wide mt-2">
                    {d.month}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Top Costliest Vehicles (Horizontal Bar Chart) */}
        <div className="rounded-3xl p-6 neumorph-outset space-y-4">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-extrabold text-primary text-sm tracking-wider flex items-center gap-1.5">
              <PieChart className="w-4 h-4 text-[#8a4f10]" /> Top Costliest Vehicles
            </h3>
            <span className="text-xs font-semibold text-secondary/80 tracking-wide">Maintenance & Fuel</span>
          </div>

          <div className="space-y-4.5 pt-2">

          </div>
        </div>

      </div>
    </div>
  );
};
