"use client";

import { useEffect, useState } from "react";
import { Bell, Building, Lock, User } from "lucide-react";
import { toast } from "react-toastify";
import api from "@/app/lib/api";
import { useDashboard } from "../DashboardContext";

const inputClass = "w-full rounded-xl border border-[#d9e4dc] bg-white px-3 py-2.5 text-sm text-[#243a2c] outline-none focus:border-[#7ba88a] focus:ring-2 focus:ring-[#dcefe0]";
const notificationOptions = [
  ["vaccinationReminders", "Vaccination reminders"],
  ["lowMilkAlerts", "Low milk production alerts"],
  ["paymentReminders", "Payment due reminders"],
  ["lowFeedAlerts", "Low feed stock alerts"],
  ["dailySummary", "Daily production summary"],
];

function SettingCard({ icon: Icon, title, description, children }) {
  return <section className="rounded-2xl border border-[#d9e4dc] bg-white p-5 shadow-sm sm:p-6"><div className="mb-5 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><Icon size={19} /></span><div><h2 className="font-bold text-[#14281d]">{title}</h2><p className="text-sm text-[#7d8e84]">{description}</p></div></div>{children}</section>;
}

export default function SettingsPage() {
  const { displayName, email, updateCurrentUser } = useDashboard();
  const [farm, setFarm] = useState({ farmName: "", ownerName: "", location: "", contact: "" });
  const [account, setAccount] = useState({ displayName: "", email: "" });
  const [password, setPassword] = useState({ currentPassword: "", newPassword: "" });
  const [notifications, setNotifications] = useState({ vaccinationReminders: true, lowMilkAlerts: true, paymentReminders: true, lowFeedAlerts: true, dailySummary: true });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");

  useEffect(() => {
    setAccount({ displayName: displayName || "", email: email || "" });
    api.get("/farm/settings")
      .then(({ data }) => {
        setFarm({ farmName: data.settings.farmName || "", ownerName: data.settings.ownerName || "", location: data.settings.location || "", contact: data.settings.contact || "" });
        setNotifications((current) => ({ ...current, ...(data.settings.notificationPreferences || {}) }));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [displayName, email]);

  const saveFarm = async (event) => {
    event.preventDefault(); setSaving("farm");
    try { const { data } = await api.patch("/farm/settings", farm); setFarm({ farmName: data.settings.farmName, ownerName: data.settings.ownerName, location: data.settings.location, contact: data.settings.contact }); toast.success("Farm information saved"); }
    finally { setSaving(""); }
  };
  const saveAccount = async (event) => {
    event.preventDefault(); setSaving("account");
    try { const { data } = await api.patch("/farm/account", account); setAccount({ displayName: data.user.name, email: data.user.email }); updateCurrentUser({ name: data.user.name, email: data.user.email }); toast.success("Account updated"); }
    finally { setSaving(""); }
  };
  const savePassword = async (event) => {
    event.preventDefault(); setSaving("password");
    try { await api.patch("/farm/account/password", password); setPassword({ currentPassword: "", newPassword: "" }); toast.success("Password updated"); }
    finally { setSaving(""); }
  };
  const toggleNotification = async (key) => {
    const previous = notifications;
    const next = { ...previous, [key]: !previous[key] };
    setNotifications(next);
    try { const { data } = await api.patch("/farm/settings", { notificationPreferences: next }); setNotifications(data.settings.notificationPreferences); }
    catch { setNotifications(previous); }
  };

  const renderFields = (items, values, setValues) => <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{items.map(([key, label, type = "text"]) => <label key={key} className="block"><span className="mb-1.5 block text-xs font-semibold text-[#61796a]">{label}</span><input required type={type} minLength={key === "newPassword" ? 8 : undefined} autoComplete={type === "password" ? (key === "currentPassword" ? "current-password" : "new-password") : undefined} value={values[key]} onChange={(event) => setValues((current) => ({ ...current, [key]: event.target.value }))} className={inputClass} /></label>)}</div>;
  const saveButton = (name, label) => <button type="submit" disabled={loading || saving === name} className="mt-4 rounded-xl bg-[#14532d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1e6a3b] disabled:cursor-wait disabled:opacity-60">{saving === name ? "Saving…" : label}</button>;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div><p className="text-sm font-semibold uppercase tracking-wide text-[#35734c]">Preferences</p><h1 className="mt-1 text-2xl font-bold tracking-tight text-[#10251a] sm:text-3xl">Settings</h1><p className="mt-1 text-sm text-[#718278]">Manage farm configuration and account preferences.</p></div>
      <SettingCard icon={Building} title="Farm Information" description="Basic farm details"><form onSubmit={saveFarm}>{renderFields([["farmName","Farm Name"],["ownerName","Owner Name"],["location","Location"],["contact","Contact","tel"]], farm, setFarm)}{saveButton("farm","Save farm details")}</form></SettingCard>
      <SettingCard icon={User} title="Account" description="User profile and login"><form onSubmit={saveAccount}>{renderFields([["email","Email","email"],["displayName","Display Name"]], account, setAccount)}{saveButton("account","Save account")}</form></SettingCard>
      <SettingCard icon={Lock} title="Security" description="Password and authentication"><form onSubmit={savePassword}>{renderFields([["currentPassword","Current Password","password"],["newPassword","New Password","password"]], password, setPassword)}<p className="mt-2 text-xs text-[#8a988f]">Use at least 8 characters for your new password.</p>{saveButton("password","Update password")}</form></SettingCard>
      <SettingCard icon={Bell} title="Notifications" description="Manage alert preferences"><div className="space-y-1">{notificationOptions.map(([key, label]) => <div key={key} className="flex items-center justify-between gap-4 border-b border-[#edf1ed] py-3 last:border-0"><span className="text-sm text-[#385243]">{label}</span><button type="button" role="switch" aria-checked={notifications[key]} aria-label={label} onClick={() => toggleNotification(key)} className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${notifications[key] ? "bg-[#277547]" : "bg-[#c7d2ca]"}`}><span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-transform ${notifications[key] ? "translate-x-6" : "translate-x-1"}`} /></button></div>)}</div><p className="mt-3 text-xs text-[#8a988f]">Notification preferences save automatically.</p></SettingCard>
    </div>
  );
}
