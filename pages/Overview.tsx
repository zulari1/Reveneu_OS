import React, { useEffect, useState, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ArrowUpRight, ArrowDownRight, Users, Mail, Calendar, MessageSquare, Zap } from 'lucide-react';
import { getLeads, getConversations } from '../services/api';
import { UnifiedLead, Conversation } from '../types';

const Overview: React.FC = () => {
  const [stats, setStats] = useState({
    leads: 0,
    emails: 0,
    meetings: 0,
    replies: 0
  });
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
        const [leads, convs] = await Promise.all([
            getLeads(),
            getConversations()
        ]);
        
        // 1. Calculate Headline Stats
        const totalEmails = leads.reduce((acc, lead) => acc + lead.emailsSentCount, 0);
        const booked = leads.filter(l => l.status === 'Meeting Booked' || l.meetingBooked).length; 
        
        setStats({
            leads: leads.length,
            emails: totalEmails,
            meetings: booked,
            replies: convs.length
        });

        // 2. Calculate Chart Data (Last 7 Days)
        const days = 7;
        const data = [];
        const now = new Date();

        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(now.getDate() - i);
            const dateStr = d.toISOString().split('T')[0]; // YYYY-MM-DD
            const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });

            // Count New Leads (using sequenceStartDate as entry point)
            const dailyLeads = leads.filter(l => {
                if (!l.sequenceStartDate) return false;
                // Simple string match for YYYY-MM-DD
                return l.sequenceStartDate.startsWith(dateStr);
            }).length;

            // Count Replies (First inbound message in thread)
            const dailyReplies = convs.filter(c => {
                const firstInbound = c.timeline.find(e => e.direction === 'inbound');
                if (!firstInbound) return false;
                // Check if timestamp contains the date string
                return firstInbound.timestamp.startsWith(dateStr);
            }).length;

            data.push({
                name: dayName,
                leads: dailyLeads,
                replies: dailyReplies
            });
        }
        
        setChartData(data);
        setLoading(false);
    };
    fetchData();
  }, []);

  const MetricCard = ({ title, value, trend, icon: Icon, color }: any) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-all">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-2 rounded-lg ${color}`}>
          <Icon size={20} className="text-white" />
        </div>
        <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${trend >= 0 ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'}`}>
          {trend >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {Math.abs(trend)}%
        </div>
      </div>
      <h3 className="text-gray-500 dark:text-gray-400 text-sm font-medium">{title}</h3>
      <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{value.toLocaleString()}</p>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard Overview</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Real-time revenue engine performance.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="Total Leads" value={stats.leads} trend={12} icon={Users} color="bg-blue-500" />
        <MetricCard title="Emails Sent" value={stats.emails} trend={8} icon={Mail} color="bg-indigo-500" />
        <MetricCard title="Replies" value={stats.replies} trend={5} icon={MessageSquare} color="bg-purple-500" />
        <MetricCard title="Meetings" value={stats.meetings} trend={15} icon={Calendar} color="bg-green-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Pipeline Velocity</h3>
            <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">Last 7 Days</span>
          </div>
          <div className="h-72 w-full">
            {loading ? (
                <div className="h-full w-full flex items-center justify-center text-gray-400 text-sm">Loading chart data...</div>
            ) : (
                <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                    <defs>
                    <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorReplies" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                    </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" strokeOpacity={0.1} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9CA3AF', fontSize: 12}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#9CA3AF', fontSize: 12}} />
                    <Tooltip 
                        contentStyle={{backgroundColor: '#1F2937', borderRadius: '8px', border: 'none', color: '#F3F4F6'}}
                        itemStyle={{color: '#E5E7EB'}}
                    />
                    <Area type="monotone" dataKey="leads" name="New Leads" stroke="#3B82F6" strokeWidth={2} fillOpacity={1} fill="url(#colorLeads)" />
                    <Area type="monotone" dataKey="replies" name="Replies" stroke="#10B981" strokeWidth={2} fillOpacity={1} fill="url(#colorReplies)" />
                </AreaChart>
                </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">System Health</h3>
          <div className="flex-1 flex flex-col justify-center space-y-6">
             <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-100 dark:border-green-800/30">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <div className="w-3 h-3 bg-green-500 rounded-full animate-ping absolute top-0 left-0 opacity-75"></div>
                        <div className="w-3 h-3 bg-green-500 rounded-full relative"></div>
                    </div>
                    <div>
                        <p className="font-semibold text-gray-900 dark:text-white text-sm">All Agents Active</p>
                        <p className="text-xs text-green-700 dark:text-green-400">3 workflows running</p>
                    </div>
                </div>
                <Zap size={18} className="text-green-600 dark:text-green-400" />
             </div>
             
             <div className="space-y-4">
                 <div className="space-y-2">
                     <div className="flex justify-between text-sm">
                         <span className="text-gray-500 dark:text-gray-400">API Usage</span>
                         <span className="font-medium text-gray-900 dark:text-white">68%</span>
                     </div>
                     <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2">
                         <div className="bg-blue-500 h-2 rounded-full" style={{width: '68%'}}></div>
                     </div>
                 </div>
                 <div className="space-y-2">
                     <div className="flex justify-between text-sm">
                         <span className="text-gray-500 dark:text-gray-400">Email Quota</span>
                         <span className="font-medium text-gray-900 dark:text-white">42%</span>
                     </div>
                     <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2">
                         <div className="bg-indigo-500 h-2 rounded-full" style={{width: '42%'}}></div>
                     </div>
                 </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Overview;