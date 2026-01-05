import React, { useEffect, useState, useMemo } from 'react';
import { getWebLeads, getWebConversations } from '../services/api';
import { WebLead, WebConversationThread } from '../types';
import { Globe, MessageCircle, Target, UserPlus, ArrowRight, Clock, User, Sparkles, ChevronDown, ChevronUp, ExternalLink, X, Calendar, MapPin, Building2, Phone, Search } from 'lucide-react';
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer } from 'recharts';

const WebsiteAI: React.FC = () => {
  const [leads, setLeads] = useState<WebLead[]>([]);
  const [conversations, setConversations] = useState<WebConversationThread[]>([]);
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState<any[]>([]);
  
  // Interaction State
  const [selectedLead, setSelectedLead] = useState<WebLead | null>(null);
  const [showAllLeads, setShowAllLeads] = useState(false);
  const [leadSearch, setLeadSearch] = useState('');

  useEffect(() => {
    Promise.all([getWebLeads(), getWebConversations()]).then(([leadsData, convsData]) => {
        setLeads(leadsData);
        setConversations(convsData);
        
        // Calculate Chart Data from Leads (Visitors vs Qualified)
        const days = 7;
        const data = [];
        const now = new Date();

        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(now.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];
            const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });

            const dailyLeads = leadsData.filter(l => l.firstSeen.startsWith(dateStr));
            
            // "Visitors" is loosely based on total captured sessions/leads for this demo as we don't have raw logs
            const visitors = dailyLeads.length; 
            const qualified = dailyLeads.filter(l => ['Qualified', 'Sales Ready', 'Booking'].includes(l.qualificationStatus) || ['Sales', 'Booking'].includes(l.intent)).length;

            data.push({
                name: dayName,
                visitors: visitors,
                leads: qualified
            });
        }
        setChartData(data);
        setLoading(false);
    });
  }, []);

  const metrics = useMemo(() => {
      const totalConversations = conversations.length;
      const qualifiedConversations = conversations.filter(c => ['Booking', 'Sales', 'Qualified'].includes(c.primaryIntent)).length;
      const totalMessages = conversations.reduce((acc, c) => acc + c.messageCount, 0);
      const conversionRate = totalConversations > 0 ? (qualifiedConversations / totalConversations) * 100 : 0;

      return {
          totalConversations,
          qualifiedConversations,
          totalMessages,
          conversionRate
      };
  }, [conversations]);

  const filteredLeads = useMemo(() => {
      if (!leadSearch) return leads;
      const lower = leadSearch.toLowerCase();
      return leads.filter(l => 
          l.email.toLowerCase().includes(lower) || 
          l.company.toLowerCase().includes(lower) ||
          l.firstName.toLowerCase().includes(lower) ||
          l.lastName.toLowerCase().includes(lower)
      );
  }, [leads, leadSearch]);

  if (loading) return <div className="p-12 text-center text-gray-400">Syncing Web Data...</div>;

  return (
    <div className="space-y-6 animate-fade-in relative">
        <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Website Intelligence</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm">Inbound traffic analysis and chatbot conversions.</p>
        </div>

        {/* Real Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
             <MetricBox label="Active Conversations" value={metrics.totalConversations} icon={MessageCircle} color="text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30" />
             <MetricBox label="Qualified Leads" value={metrics.qualifiedConversations} icon={Target} color="text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/30" />
             <MetricBox label="Total Messages" value={metrics.totalMessages} icon={Globe} color="text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/30" />
             <MetricBox label="Conversion Rate" value={`${metrics.conversionRate.toFixed(1)}%`} icon={UserPlus} color="text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/30" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Conversation Feed */}
            <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col max-h-[800px]">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-750 rounded-t-xl">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">Live Conversation Feed</h3>
                    <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1.5 text-xs text-green-600 dark:text-green-400 font-bold px-2.5 py-1 bg-white dark:bg-gray-700 border border-green-200 dark:border-green-800 rounded-full shadow-sm">
                            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span> 
                            {metrics.totalConversations} Active Threads
                        </span>
                    </div>
                </div>
                
                <div className="overflow-y-auto flex-1 p-4 space-y-4 bg-gray-50/50 dark:bg-gray-900/50">
                    {conversations.length === 0 ? (
                        <div className="text-center py-12 text-gray-400">No active conversations found.</div>
                    ) : (
                        conversations.map(conv => (
                            <ConversationCard key={conv.conversationId} conversation={conv} />
                        ))
                    )}
                </div>
            </div>

            {/* Side Analytics & Inbound Leads */}
            <div className="space-y-6">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                     <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Traffic Conversion</h3>
                     <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="colorTraffic" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.1}/>
                                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="name" hide />
                                <Tooltip 
                                    contentStyle={{backgroundColor: '#1F2937', borderRadius: '8px', border: 'none', color: '#F3F4F6'}}
                                    itemStyle={{color: '#E5E7EB'}}
                                />
                                <Area type="monotone" dataKey="visitors" stroke="#94A3B8" fill="transparent" strokeDasharray="3 3" />
                                <Area type="monotone" dataKey="leads" stroke="#3B82F6" fill="url(#colorTraffic)" strokeWidth={2} />
                            </AreaChart>
                        </ResponsiveContainer>
                     </div>
                     <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-lg">
                         <p className="text-xs text-blue-600 dark:text-blue-300 mb-2 font-bold uppercase">AI Insight</p>
                         <p className="text-sm text-gray-800 dark:text-gray-200 font-medium">Pricing page visitors are converting 3x higher when "Pricing Helper" agent is active.</p>
                     </div>
                </div>

                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Inbound Leads</h3>
                        <button 
                            onClick={() => setShowAllLeads(true)}
                            className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                        >
                            View All ({leads.length})
                        </button>
                    </div>
                    <div className="space-y-3">
                        {leads.slice(0, 5).map(lead => (
                            <div 
                                key={lead.id} 
                                onClick={() => setSelectedLead(lead)}
                                className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-750 border border-gray-100 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer group"
                            >
                                <div>
                                    <p className="text-sm font-bold text-gray-900 dark:text-white truncate max-w-[120px] group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{lead.firstName} {lead.lastName || lead.email}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[120px]">{lead.company || lead.email}</p>
                                </div>
                                <StatusBadge status={lead.qualificationStatus} />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>

        {/* --- MODAL: All Leads Table --- */}
        {showAllLeads && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8">
                <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => setShowAllLeads(false)}></div>
                <div className="bg-white dark:bg-gray-900 w-full max-w-6xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col relative z-10 overflow-hidden border border-gray-200 dark:border-gray-700">
                    <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-800">
                        <div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">All Website Leads</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Comprehensive list of visitors captured by Web AI.</p>
                        </div>
                        <div className="flex gap-3">
                            <div className="relative">
                                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input 
                                    type="text" 
                                    placeholder="Search leads..." 
                                    value={leadSearch}
                                    onChange={(e) => setLeadSearch(e.target.value)}
                                    className="pl-9 pr-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20" 
                                />
                            </div>
                            <button onClick={() => setShowAllLeads(false)} className="p-2 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg">
                                <X size={20} />
                            </button>
                        </div>
                    </div>
                    <div className="flex-1 overflow-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 dark:bg-gray-750 text-gray-500 dark:text-gray-400 font-medium sticky top-0 z-10">
                                <tr>
                                    <th className="px-6 py-3">Name / Email</th>
                                    <th className="px-6 py-3">Company</th>
                                    <th className="px-6 py-3">Intent</th>
                                    <th className="px-6 py-3">Qualification</th>
                                    <th className="px-6 py-3">Source</th>
                                    <th className="px-6 py-3">Last Seen</th>
                                    <th className="px-6 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                {filteredLeads.map(lead => (
                                    <tr 
                                        key={lead.id} 
                                        onClick={() => { setSelectedLead(lead); setShowAllLeads(false); }}
                                        className="hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer transition-colors"
                                    >
                                        <td className="px-6 py-4">
                                            <p className="font-bold text-gray-900 dark:text-white">{lead.firstName} {lead.lastName}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">{lead.email}</p>
                                        </td>
                                        <td className="px-6 py-4 text-gray-700 dark:text-gray-300">
                                            {lead.company ? (
                                                <div className="flex items-center gap-1">
                                                    <Building2 size={12} className="text-gray-400" /> {lead.company}
                                                </div>
                                            ) : '-'}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded text-xs font-bold border ${getIntentColor(lead.intent)}`}>
                                                {lead.intent}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <StatusBadge status={lead.qualificationStatus} />
                                        </td>
                                        <td className="px-6 py-4 text-gray-500 dark:text-gray-400">
                                            {lead.source}
                                        </td>
                                        <td className="px-6 py-4 text-gray-500 dark:text-gray-400">
                                            {new Date(lead.lastSeen).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button className="text-blue-600 dark:text-blue-400 hover:underline text-xs font-bold">View</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        )}

        {/* --- DRAWER: Lead Details --- */}
        {selectedLead && (
            <div className="fixed inset-0 z-50 flex justify-end">
                <div className="absolute inset-0 bg-black/20 backdrop-blur-sm transition-opacity" onClick={() => setSelectedLead(null)}></div>
                <div className="relative w-full max-w-2xl bg-white dark:bg-gray-900 h-full shadow-2xl flex flex-col animate-slide-in-right">
                    
                    {/* Header */}
                    <div className="px-6 py-5 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex justify-between items-start">
                        <div className="flex gap-4">
                            <div className="w-14 h-14 rounded-full bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 flex items-center justify-center text-xl font-bold text-gray-700 dark:text-gray-200 shadow-sm">
                                {selectedLead.firstName[0] || selectedLead.email[0]}
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white">{selectedLead.firstName} {selectedLead.lastName}</h3>
                                <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-sm text-gray-600 dark:text-gray-300">
                                    <span className="flex items-center gap-1.5"><Building2 size={14} /> {selectedLead.company || 'Unknown Co'}</span>
                                    <span className="flex items-center gap-1.5"><MapPin size={14} /> {selectedLead.country || 'Unknown Location'}</span>
                                </div>
                                <div className="flex gap-2 mt-3">
                                    <span className={`px-2 py-0.5 rounded text-xs font-bold border ${getIntentColor(selectedLead.intent)}`}>
                                        {selectedLead.intent} Intent
                                    </span>
                                    <span className="px-2 py-0.5 rounded text-xs font-medium bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                                        {selectedLead.sessions} Sessions
                                    </span>
                                </div>
                            </div>
                        </div>
                        <button onClick={() => setSelectedLead(null)} className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                            <X size={24} />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-6">
                        
                        {/* Qualification Status */}
                        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-xl p-4">
                            <div className="flex items-start gap-3">
                                <Sparkles className="text-blue-600 dark:text-blue-400 flex-shrink-0" size={20} />
                                <div>
                                    <h4 className="font-bold text-blue-900 dark:text-blue-300 text-sm">AI Qualification Analysis</h4>
                                    <div className="mt-2 text-sm text-blue-800 dark:text-blue-200 leading-relaxed">
                                        <p><strong>Status:</strong> {selectedLead.qualificationStatus}</p>
                                        <p className="mt-1"><strong>Notes:</strong> {selectedLead.notes || 'No specific notes recorded by the AI agent.'}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Contact Info */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700">
                                <p className="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold mb-2">Contact Details</p>
                                <div className="space-y-2 text-sm">
                                    <div className="flex items-center gap-2">
                                        <User size={14} className="text-gray-400" />
                                        <span className="text-gray-900 dark:text-white truncate" title={selectedLead.email}>{selectedLead.email}</span>
                                    </div>
                                    {selectedLead.phone && (
                                        <div className="flex items-center gap-2">
                                            <Phone size={14} className="text-gray-400" />
                                            <span className="text-gray-900 dark:text-white">{selectedLead.phone}</span>
                                        </div>
                                    )}
                                    {selectedLead.website && (
                                        <div className="flex items-center gap-2">
                                            <Globe size={14} className="text-gray-400" />
                                            <a href={selectedLead.website} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline truncate">{selectedLead.website}</a>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700">
                                <p className="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold mb-2">Visit Intelligence</p>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">First Seen:</span>
                                        <span className="text-gray-900 dark:text-white">{new Date(selectedLead.firstSeen).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Last Active:</span>
                                        <span className="text-gray-900 dark:text-white">{new Date(selectedLead.lastSeen).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Source:</span>
                                        <span className="text-gray-900 dark:text-white">{selectedLead.source}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Timezone:</span>
                                        <span className="text-gray-900 dark:text-white">{selectedLead.timezone}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Associated Conversation */}
                        {conversations.find(c => c.leadId === selectedLead.id) && (
                            <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
                                <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-3">Conversation Transcript</h4>
                                <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700 max-h-60 overflow-y-auto space-y-3">
                                    {conversations.find(c => c.leadId === selectedLead.id)?.messages.map((msg, idx) => (
                                        <div key={idx} className="text-xs space-y-1">
                                            <div className="font-bold text-blue-600 dark:text-blue-400">User: <span className="text-gray-700 dark:text-gray-300 font-normal">{msg.userMessage}</span></div>
                                            <div className="font-bold text-purple-600 dark:text-purple-400 pl-4 border-l-2 border-purple-200 dark:border-purple-800">AI: <span className="text-gray-700 dark:text-gray-300 font-normal">{msg.aiResponse}</span></div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex justify-end gap-3">
                        <button onClick={() => setSelectedLead(null)} className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700">
                            Close
                        </button>
                        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 shadow-sm">
                            Push to CRM
                        </button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

const ConversationCard: React.FC<{ conversation: WebConversationThread }> = ({ conversation }) => {
    const [expanded, setExpanded] = useState(false);

    return (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shadow-sm transition-all duration-300">
            <div 
                className="p-4 flex items-center justify-between cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors"
                onClick={() => setExpanded(!expanded)}
            >
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-100 to-blue-100 dark:from-purple-900 dark:to-blue-900 flex items-center justify-center text-purple-600 dark:text-purple-300 font-bold text-xs border border-purple-200 dark:border-purple-800">
                        {conversation.leadId.substring(0, 2)}
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h4 className="font-bold text-gray-900 dark:text-white text-sm">{conversation.conversationId}</h4>
                            <span className="text-[10px] bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 px-2 py-0.5 rounded border border-gray-200 dark:border-gray-600">{conversation.leadId}</span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mt-1">
                            <span className="flex items-center gap-1"><Clock size={10} /> {new Date(conversation.lastTime).toLocaleString()}</span>
                            <span>•</span>
                            <span className="font-medium text-gray-700 dark:text-gray-300">{conversation.messageCount} messages</span>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <span className={`px-2.5 py-1 rounded text-xs font-bold border ${getIntentColor(conversation.primaryIntent)}`}>
                        {conversation.primaryIntent}
                    </span>
                    <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                        {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </button>
                </div>
            </div>

            {expanded && (
                <div className="bg-gray-50 dark:bg-gray-900/50 p-4 border-t border-gray-100 dark:border-gray-700 space-y-6">
                    {conversation.messages.map((msg, idx) => (
                        <div key={idx} className="space-y-4">
                            {/* User Message */}
                            <div className="flex justify-start">
                                <div className="flex gap-3 max-w-[85%]">
                                    <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center flex-shrink-0 text-gray-500 dark:text-gray-400">
                                        <User size={14} />
                                    </div>
                                    <div>
                                        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-3 rounded-2xl rounded-tl-none shadow-sm text-sm text-gray-800 dark:text-gray-200">
                                            {msg.userMessage}
                                        </div>
                                        <p className="text-[10px] text-gray-400 mt-1 ml-1">{new Date(msg.timestamp).toLocaleTimeString()}</p>
                                    </div>
                                </div>
                            </div>

                            {/* AI Response */}
                            <div className="flex justify-end">
                                <div className="flex flex-row-reverse gap-3 max-w-[85%]">
                                    <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center flex-shrink-0 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                                        <Sparkles size={14} />
                                    </div>
                                    <div>
                                        <div className="bg-blue-600 text-white p-3 rounded-2xl rounded-tr-none shadow-md text-sm">
                                            {msg.aiResponse}
                                        </div>
                                        <div className="flex items-center justify-end gap-2 mt-1 mr-1">
                                             <span className="text-[10px] text-gray-400 uppercase tracking-wide font-medium">{msg.intent} Detected</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

const MetricBox = ({ label, value, icon: Icon, color }: any) => (
    <div className="bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex justify-between items-start">
        <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
        </div>
        <div className={`p-2 rounded-lg ${color}`}><Icon size={20} /></div>
    </div>
);

const StatusBadge = ({ status }: { status: string }) => {
    let styles = 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600';
    if (status === 'Qualified' || status === 'Sales Ready') styles = 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800';
    if (status === 'Unqualified') styles = 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800';
    
    return (
        <span className={`text-xs px-2 py-1 rounded-full border ${styles}`}>
            {status}
        </span>
    );
};

const getIntentColor = (intent: string) => {
    switch(intent) {
        case 'Booking': return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800';
        case 'Sales': 
        case 'High': return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800';
        case 'Question':
        case 'Medium': return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800';
        default: return 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600';
    }
}

export default WebsiteAI;