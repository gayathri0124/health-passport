"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

export default function OrganizationDashboard() {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "STAFF" });
  const router = useRouter();

  const fetchStaff = async () => {
    try {
      const res = await fetch("/api/provider/organization/staff");
      if (res.status === 401) {
        router.push("/provider/login");
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setStaff(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch("/api/provider/organization/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setForm({ name: "", email: "", password: "", role: "STAFF" });
      setShowAdd(false);
      fetchStaff();
    } catch (e: any) {
      setError(e.message);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
       <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 p-6 sm:p-10 text-slate-50">
      <div className="max-w-5xl mx-auto">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-2 text-teal-500 font-bold text-[10px] uppercase tracking-widest mb-1">
               <div className="w-1.5 h-1.5 rounded-full bg-teal-500"></div>
               Verified Organization
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Organization Portal</h1>
            <p className="text-slate-500 mt-1 text-sm">Manage your healthcare staff and trusted accounts</p>
          </div>
          <div className="flex gap-3">
             <button 
               onClick={() => setShowAdd(!showAdd)}
               className="bg-teal-600 hover:bg-teal-500 text-white text-sm font-bold px-5 py-2.5 rounded-2xl transition-all shadow-lg shadow-teal-600/20"
             >
               {showAdd ? "Cancel" : "Add Staff member"}
             </button>
             <button 
               onClick={async () => {
                 await fetch("/api/auth/logout", { method: "POST" });
                 router.push("/provider/login");
               }}
               className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-bold px-5 py-2.5 rounded-2xl transition-all"
             >
               Logout
             </button>
          </div>
        </header>

        {showAdd && (
          <div className="bg-gray-900 border border-slate-800 rounded-3xl p-6 mb-8 shadow-2xl">
            <h2 className="text-lg font-bold mb-4">Add new staff account</h2>
            <form onSubmit={handleAddStaff} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               <div className="space-y-1">
                 <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Full Name</label>
                 <input 
                   value={form.name}
                   onChange={e => setForm({...form, name: e.target.value})}
                   className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 outline-none focus:border-teal-500" 
                   placeholder="Dr. Sarah Lee"
                 />
               </div>
               <div className="space-y-1">
                 <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Email Address</label>
                 <input 
                   type="email"
                   value={form.email}
                   onChange={e => setForm({...form, email: e.target.value})}
                   className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 outline-none focus:border-teal-500" 
                   placeholder="sarah@hope.org"
                 />
               </div>
               <div className="space-y-1">
                 <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Temporary Password</label>
                 <input 
                   type="password"
                   value={form.password}
                   onChange={e => setForm({...form, password: e.target.value})}
                   className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 outline-none focus:border-teal-500" 
                   placeholder="••••••••"
                 />
               </div>
               <div className="space-y-1">
                 <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Role</label>
                 <select 
                   value={form.role}
                   onChange={e => setForm({...form, role: e.target.value})}
                   className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 outline-none focus:border-teal-500"
                 >
                   <option value="STAFF">Medical Staff (Default)</option>
                   <option value="EMERGENCY">Emergency Responder</option>
                   <option value="ORG_ADMIN">Co-Administrator</option>
                 </select>
               </div>
               <div className="sm:col-span-2 pt-2">
                 <button type="submit" className="w-full bg-teal-600 hover:bg-teal-500 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-teal-600/20">
                   Create Trusted Account
                 </button>
               </div>
            </form>
            {error && <p className="text-red-400 text-xs mt-4 ml-1">{error}</p>}
          </div>
        )}

        <div className="bg-gray-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
           <div className="overflow-x-auto">
             <table className="w-full text-left">
               <thead>
                 <tr className="bg-slate-800/30 border-b border-slate-800">
                   <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Team Member</th>
                   <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Role</th>
                   <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Status</th>
                   <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Joined</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-800">
                 {staff.map(member => (
                   <tr key={member.id} className="hover:bg-slate-800/20 transition-colors">
                      <td className="px-6 py-5">
                         <p className="font-semibold">{member.name}</p>
                         <p className="text-xs text-slate-500">{member.email}</p>
                      </td>
                      <td className="px-6 py-5">
                         <span className="text-[10px] font-bold px-2 py-1 rounded-lg bg-slate-800 text-slate-400 uppercase tracking-tighter">
                           {member.role}
                         </span>
                      </td>
                      <td className="px-6 py-5">
                         <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                            Verified through Org
                         </div>
                      </td>
                      <td className="px-6 py-5 text-sm text-slate-500">
                         {new Date(member.createdAt).toLocaleDateString()}
                      </td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
           {staff.length === 0 && (
             <div className="py-20 text-center text-slate-500">
                No staff members found. Add your first team member to get started.
             </div>
           )}
        </div>
      </div>
    </div>
  );
}
