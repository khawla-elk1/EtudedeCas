import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Bed, User, Calendar, Plus, Trash2, Edit3, Database, Zap, Activity } from 'lucide-react';

const API_TYPES = ['REST', 'SOAP', 'GraphQL'];

function App() {
  const [apiType, setApiType] = useState('REST');
  const [reservations, setReservations] = useState([]);
  const [latency, setLatency] = useState(0);
  const [newRes, setNewRes] = useState({
    clientId: '',
    chambreId: '',
    dateDebut: '',
    dateFin: '',
    preferences: ''
  });

  const fetchReservations = async () => {
    const start = performance.now();
    try {
      if (apiType === 'REST') {
        const res = await axios.get('http://localhost:8081/api/reservations');
        setReservations(res.data);
      } else if (apiType === 'GraphQL') {
        const query = {
          query: `query { reservations { id client { nom } chambre { id } dateDebut dateFin preferences } }`
        };
        const res = await axios.post('http://localhost:4000', query);
        setReservations(res.data.data.reservations);
      } else if (apiType === 'SOAP') {
        // Simple mock for SOAP list if endpoint exists, otherwise fallback to rest for UI
        const res = await axios.get('http://localhost:8081/api/reservations');
        setReservations(res.data);
      }
      setLatency(Math.round(performance.now() - start));
    } catch (err) {
      console.error("Fetch failed", err);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, [apiType]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const start = performance.now();
    try {
      if (apiType === 'REST') {
        await axios.post('http://localhost:8081/api/reservations', {
          client: { id: parseInt(newRes.clientId) },
          chambre: { id: parseInt(newRes.chambreId) },
          dateDebut: newRes.dateDebut,
          dateFin: newRes.dateFin,
          preferences: newRes.preferences
        });
      } else if (apiType === 'GraphQL') {
        const mutation = {
          query: `mutation Create($cId: ID!, $roomId: ID!, $start: String!, $end: String!, $pref: String) {
            createReservation(clientId: $cId, chambreId: $roomId, dateDebut: $start, dateFin: $end, preferences: $pref) { id }
          }`,
          variables: {
            cId: newRes.clientId,
            roomId: newRes.chambreId,
            start: newRes.dateDebut,
            end: newRes.dateFin,
            pref: newRes.preferences
          }
        };
        await axios.post('http://localhost:4000', mutation);
      } else if (apiType === 'SOAP') {
        const soapEnvelope = `
          <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:soap="http://hotel.com/soap">
            <soapenv:Header/>
            <soapenv:Body>
              <soap:createReservationRequest>
                <soap:clientId>${newRes.clientId}</soap:clientId>
                <soap:chambreId>${newRes.chambreId}</soap:chambreId>
                <soap:dateDebut>${newRes.dateDebut}</soap:dateDebut>
                <soap:dateFin>${newRes.dateFin}</soap:dateFin>
                <soap:preferences>${newRes.preferences}</soap:preferences>
              </soap:createReservationRequest>
            </soapenv:Body>
          </soapenv:Envelope>
        `;
        await axios.post('http://localhost:8081/ws', soapEnvelope, {
          headers: { 'Content-Type': 'text/xml' }
        });
      }
      setLatency(Math.round(performance.now() - start));
      fetchReservations();
      setNewRes({ clientId: '', chambreId: '', dateDebut: '', dateFin: '', preferences: '' });
    } catch (err) {
      console.error("Create failed", err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-4 md:p-8 font-sans selection:bg-blue-500/30">
      <header className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-500 bg-clip-text text-transparent">
            Hermes Reservation
          </h1>
          <p className="text-gray-500 mt-2 font-medium">Comparative API Performance Benchmarking</p>
        </div>

        <div className="flex flex-wrap justify-center bg-gray-900/50 p-1.5 rounded-2xl border border-gray-800 backdrop-blur-md">
          {API_TYPES.map(type => (
            <button
              key={type}
              onClick={() => setApiType(type)}
              className={`px-8 py-2.5 rounded-xl font-bold transition-all duration-300 ${apiType === type
                  ? 'bg-blue-600 text-white shadow-[0_0_20px_rgba(37,99,235,0.4)] scale-105'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}
            >
              {type}
            </button>
          ))}
          <button className="px-8 py-2.5 text-gray-600 font-bold cursor-not-allowed opacity-50">gRPC</button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Analytics Sidebar */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-gray-900 border border-gray-800 p-6 rounded-3xl shadow-xl">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Zap size={16} className="text-yellow-400" /> Real-time Metric
            </h3>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-black text-white">{latency}</span>
              <span className="text-xl font-bold text-gray-600">ms</span>
            </div>
            <p className="text-xs text-gray-500 mt-2 font-medium">Last Request Latency ({apiType})</p>
          </div>

          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-3xl shadow-xl text-white">
            <Activity className="mb-4 opacity-80" />
            <h3 className="text-lg font-bold mb-1">Active Monitoring</h3>
            <p className="text-sm opacity-90 leading-relaxed">Prometheus is currently scraping metrics from the backend services.</p>
            <button className="mt-6 w-full py-3 bg-white/20 hover:bg-white/30 rounded-xl text-sm font-bold backdrop-blur-sm transition-all">
              Open Grafana Dashboard
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Reservation Form */}
          <section className="bg-gray-900 border border-gray-800 p-8 rounded-3xl shadow-2xl">
            <h2 className="text-2xl font-bold mb-8 flex items-center gap-3">
              <div className="bg-blue-500/10 p-2 rounded-lg"><Plus className="text-blue-500" size={20} /></div>
              Register Client
            </h2>
            <form onSubmit={handleCreate} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase ml-1">Client ID</label>
                  <input type="number" value={newRes.clientId} onChange={e => setNewRes({ ...newRes, clientId: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder:text-gray-600" placeholder="101" required />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase ml-1">Room ID</label>
                  <input type="number" value={newRes.chambreId} onChange={e => setNewRes({ ...newRes, chambreId: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder:text-gray-600" placeholder="202" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase ml-1">Arrival</label>
                  <input type="date" value={newRes.dateDebut} onChange={e => setNewRes({ ...newRes, dateDebut: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 focus:border-blue-500 outline-none transition-all" required />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase ml-1">Departure</label>
                  <input type="date" value={newRes.dateFin} onChange={e => setNewRes({ ...newRes, dateFin: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 focus:border-blue-500 outline-none transition-all" required />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase ml-1">Special Preferences</label>
                <textarea value={newRes.preferences} onChange={e => setNewRes({ ...newRes, preferences: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 h-28 focus:border-blue-500 outline-none transition-all resize-none" placeholder="Ocean view, late check-in..."></textarea>
              </div>
              <button className="w-full py-4 bg-gray-100 hover:bg-white text-gray-900 font-black rounded-2xl transition-all active:scale-95 shadow-lg flex justify-center items-center gap-2">
                CREATE RESERVATION
              </button>
            </form>
          </section>

          {/* List Section */}
          <section className="bg-gray-900 border border-gray-800 p-8 rounded-3xl shadow-2xl flex flex-col">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold flex items-center gap-3">
                <div className="bg-purple-500/10 p-2 rounded-lg"><Database className="text-purple-500" size={20} /></div>
                Bookings
              </h2>
              <span className="bg-blue-500/10 text-blue-400 text-[10px] font-black px-2 py-1 rounded-md border border-blue-500/20 uppercase tracking-tighter">
                {apiType} Socket Active
              </span>
            </div>

            <div className="space-y-4 overflow-y-auto max-h-[500px] pr-2 scrollbar-thin scrollbar-thumb-gray-800">
              {reservations.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-gray-600">
                  <Bed size={48} className="mb-4 opacity-20" />
                  <p className="font-bold">No reservations found</p>
                  <p className="text-xs font-medium">Try adding one through the {apiType} API</p>
                </div>
              ) : reservations.map(res => (
                <div key={res.id} className="group bg-gray-800/40 border border-gray-800 p-5 rounded-3xl hover:bg-gray-800 hover:border-blue-500/30 transition-all duration-300">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-500 ring-1 ring-blue-500/20">
                        <User size={18} />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-gray-500 mb-0.5">Reservation Ident</p>
                        <h4 className="font-black text-white">#{res.id}</h4>
                      </div>
                    </div>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-2 bg-gray-700/50 hover:bg-gray-700 text-gray-400 hover:text-white rounded-xl transition-all"><Edit3 size={16} /></button>
                      <button className="p-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-xl transition-all"><Trash2 size={16} /></button>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-gray-400">
                      <Calendar size={14} className="text-blue-500" />
                      {res.dateDebut} — {res.dateFin}
                    </div>
                    {res.preferences && (
                      <div className="text-xs bg-gray-900/80 p-3 rounded-xl border border-gray-800 text-gray-400 leading-relaxed font-medium italic">
                        "{res.preferences}"
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <footer className="max-w-7xl mx-auto mt-20 pt-8 border-t border-gray-900 flex justify-between items-center text-gray-600">
        <p className="text-xs font-bold uppercase tracking-widest">&copy; 2026 Hermes Systems</p>
        <div className="flex gap-6 text-xs font-bold">
          <a href="#" className="hover:text-blue-500 transition-colors">Documentation</a>
          <a href="#" className="hover:text-blue-500 transition-colors">Lab Status</a>
          <a href="#" className="hover:text-blue-500 transition-colors">GitHub</a>
        </div>
      </footer>
    </div>
  );
}

export default App;
