import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Bell, Activity, AlertTriangle, PlayCircle } from 'lucide-react';

const Dashboard = () => {
  const [metrics, setMetrics] = useState([]);
  const [alerts, setAlerts] = useState([]);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      
      const resMetrics = await axios.get(`${apiUrl}/data/metrics`, { headers });
      const resAlerts = await axios.get(`${apiUrl}/data/alerts`, { headers });
      
      setMetrics(resMetrics.data.data.map(m => ({
        ...m,
        time: new Date(m.timestamp).toLocaleTimeString()
      })));
      setAlerts(resAlerts.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 3000); // Polling every 3s
    return () => clearInterval(interval);
  }, []);

  const triggerAnomaly = async () => {
    const token = localStorage.getItem('token');
    await axios.post(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/simulation`, { anomaly: true }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    fetchData();
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-6 flex flex-col font-sans">
      <header className="flex justify-between items-center mb-8 border-b border-gray-800 pb-4">
        <h1 className="text-3xl font-extrabold tracking-tight text-blue-500 flex items-center gap-2">
          <Activity size={32} /> NETFIX AI
        </h1>
        <button onClick={triggerAnomaly} className="bg-red-600 hover:bg-red-500 text-white font-semibold py-2 px-4 rounded shadow-md flex items-center gap-2 transition duration-200">
          <PlayCircle size={20} /> Simulate Anomaly
        </button>
      </header>

      <div className="grid grid-cols-3 gap-6 flex-1">
        
        {/* Charts Section */}
        <div className="col-span-2 space-y-6">
          <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700">
            <h2 className="text-xl font-semibold mb-4 text-gray-300">Latency (ms) & Packet Loss (%)</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={metrics}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="time" stroke="#9ca3af" fontSize={12} />
                  <YAxis stroke="#9ca3af" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151' }} />
                  <Line type="monotone" dataKey="latency" stroke="#ef4444" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="packetLoss" stroke="#eab308" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700">
            <h2 className="text-xl font-semibold mb-4 text-gray-300">Bandwidth (Mbps)</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={metrics}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="time" stroke="#9ca3af" fontSize={12} />
                  <YAxis stroke="#9ca3af" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151' }} />
                  <Line type="monotone" dataKey="bandwidth" stroke="#3b82f6" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Alerts Section */}
        <div className="col-span-1 bg-gray-800 rounded-xl shadow-lg border border-gray-700 p-6 overflow-hidden flex flex-col">
          <h2 className="text-xl font-semibold mb-4 text-gray-300 flex items-center gap-2">
            <Bell size={24} /> AI Predictions & Alerts
          </h2>
          <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
            {alerts.length === 0 && <p className="text-gray-500 text-center mt-10">No alerts detected.</p>}
            {alerts.map((alert, idx) => (
              <div key={idx} className={`p-4 rounded-lg border-l-4 ${
                alert.type === 'critical' ? 'border-red-500 bg-red-500/10' :
                alert.type === 'warning' ? 'border-yellow-500 bg-yellow-500/10' : 'border-green-500 bg-green-500/10'
              }`}>
                <div className="flex items-start gap-3">
                  <AlertTriangle className={`shrink-0 ${
                    alert.type === 'critical' ? 'text-red-500' :
                    alert.type === 'warning' ? 'text-yellow-500' : 'text-green-500'
                  }`} />
                  <div>
                    <h3 className="font-bold text-sm text-gray-200">{alert.message}</h3>
                    <p className="text-xs text-gray-400 mt-1">{alert.explanation}</p>
                    <span className="text-[10px] text-gray-500 mt-2 block">{new Date(alert.timestamp).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
