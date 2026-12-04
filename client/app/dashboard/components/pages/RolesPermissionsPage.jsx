"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import api from "@/app/lib/api";

export default function RolesPermissionsPage({ adminData, setAdminData, currentUserId }) {
  const [selected, setSelected] = useState(null);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState({
    name: "",
    label: "",
    description: "",
    permissions: [],
  });
  const [saving, setSaving] = useState(false);
  const roles = adminData?.roles || [];
  const permissions = adminData?.permissions || [];
  const current = roles.find((role) => role._id === selected);
  const groupNames = [
    ...new Set(permissions.map((permission) => permission.group)),
  ];

  const editRole = (role) => {
    setSelected(role._id);
    setCreating(false);
  };
  const togglePermission = (key) => {
    const role = current;
    const updated = role.permissions.includes(key)
      ? role.permissions.filter((permission) => permission !== key)
      : [...role.permissions, key];
    setAdminData((previous) => ({
      ...previous,
      roles: previous.roles.map((item) =>
        item._id === role._id ? { ...item, permissions: updated } : item,
      ),
    }));
  };
  const saveRole = async () => {
    setSaving(true);
    try {
      if (creating) {
        const { data } = await api.post("/admin/roles", draft);
        setAdminData((previous) => ({
          ...previous,
          roles: [...previous.roles, data.role],
        }));
        setSelected(data.role._id);
        setCreating(false);
      } else {
        const { data } = await api.patch(`/admin/roles/${current._id}`, {
          permissions: current.permissions,
          label: current.label,
          description: current.description,
        });
        setAdminData((previous) => ({
          ...previous,
          roles: previous.roles.map((item) =>
            item._id === data.role._id ? data.role : item,
          ),
        }));
      }
    } catch {
      /* The API interceptor reports the failure. */
    } finally {
      setSaving(false);
    }
  };
  const setAssignedRole = async (userId, role) => {
    try {
      const { data } = await api.patch(`/admin/users/${userId}/role`, { role });
      setAdminData((previous) => ({
        ...previous,
        users: previous.users.map((user) =>
          user._id === userId ? { ...user, role: data.user.role } : user,
        ),
      }));
    } catch {
      /* The API interceptor reports the failure. */
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-[#35734c]">
            Administration
          </p>
          <h2 className="mt-1 text-2xl font-bold text-[#14281d]">
            Roles & permissions
          </h2>
          <p className="mt-1 text-sm text-[#718278]">
            Control which farm tools each team role can access.
          </p>
        </div>
        <button
          onClick={() => {
            setDraft({ name: "", label: "", description: "", permissions: [] });
            setCreating(true);
            setSelected(null);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-[#14532d] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1e6a3b]"
        >
          <Plus size={17} /> Create role
        </button>
      </div>
      <div className="grid gap-5 xl:grid-cols-[minmax(250px,0.8fr)_minmax(0,1.5fr)]">
        <div className="space-y-3">
          {roles.map((role) => (
            <button
              key={role._id}
              onClick={() => editRole(role)}
              className={`w-full rounded-2xl border p-4 text-left transition ${current?._id === role._id ? "border-[#318153] bg-[#eff8f1] shadow-sm" : "border-[#dbe5de] bg-white hover:border-[#98b8a1]"}`}
            >
              <span className="flex items-center justify-between gap-2">
                <strong className="text-[#173222]">{role.label}</strong>
                {role.isSystem && (
                  <span className="rounded-full bg-[#e8f2eb] px-2 py-1 text-[10px] font-bold uppercase text-[#52745d]">
                    System
                  </span>
                )}
              </span>
              <span className="mt-1 block text-sm text-[#77877e]">
                {role.description || "Custom farm role"}
              </span>
              <span className="mt-3 block text-xs font-semibold text-[#43805a]">
                {role.permissions.length} permissions
              </span>
            </button>
          ))}
          <div className="rounded-2xl border border-[#dbe5de] bg-white p-4">
            <h3 className="mb-3 font-bold text-[#173222]">Team access</h3>
            <div className="max-h-64 space-y-3 overflow-y-auto">
              {(adminData?.users || []).map((user) => (
                <label
                  key={user._id}
                  className="flex items-center justify-between gap-3 border-t border-[#edf1ee] pt-3"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-[#294035]">
                      {user.name}
                      {user._id === currentUserId ? " (you)" : ""}
                    </span>
                    <span className="block truncate text-xs text-[#849289]">
                      {user.email}
                    </span>
                  </span>
                  <select
                    disabled={user._id === currentUserId}
                    value={user.role}
                    onChange={(event) =>
                      setAssignedRole(user._id, event.target.value)
                    }
                    className="max-w-32 rounded-lg border border-[#d5e0d8] bg-white px-2 py-1.5 text-xs font-semibold text-[#315d3e] disabled:opacity-50"
                  >
                    {roles.map((role) => (
                      <option key={role.name} value={role.name}>
                        {role.label}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          </div>
        </div>
        <section className="rounded-2xl border border-[#dbe5de] bg-white p-5 shadow-sm sm:p-6">
          {creating ? (
            <div className="mb-5 grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-medium text-[#506258]">
                Role name
                <input
                  value={draft.name}
                  onChange={(event) =>
                    setDraft({ ...draft, name: event.target.value })
                  }
                  placeholder="e.g. milker"
                  className="mt-1 w-full rounded-xl border border-[#d8e2db] px-3 py-2.5 outline-none focus:border-[#43805a]"
                />
              </label>
              <label className="text-sm font-medium text-[#506258]">
                Display name
                <input
                  value={draft.label}
                  onChange={(event) =>
                    setDraft({ ...draft, label: event.target.value })
                  }
                  placeholder="e.g. Milker"
                  className="mt-1 w-full rounded-xl border border-[#d8e2db] px-3 py-2.5 outline-none focus:border-[#43805a]"
                />
              </label>
              <label className="text-sm font-medium text-[#506258] sm:col-span-2">
                Description
                <input
                  value={draft.description}
                  onChange={(event) =>
                    setDraft({ ...draft, description: event.target.value })
                  }
                  placeholder="What this team role does"
                  className="mt-1 w-full rounded-xl border border-[#d8e2db] px-3 py-2.5 outline-none focus:border-[#43805a]"
                />
              </label>
            </div>
          ) : current ? (
            <div className="mb-5">
              <p className="text-xs font-bold uppercase tracking-wide text-[#6e8a75]">
                Editing role
              </p>
              <h3 className="mt-1 text-xl font-bold text-[#173222]">
                {current.label}
              </h3>
              <p className="text-sm text-[#7d8e84]">
                Select the permissions this role should have.
              </p>
            </div>
          ) : (
            <div className="mb-5">
              <h3 className="text-xl font-bold text-[#173222]">
                Choose a role
              </h3>
              <p className="text-sm text-[#7d8e84]">
                Select a role to review or edit its permissions.
              </p>
            </div>
          )}
          {(creating || current) && (
            <div className="space-y-5">
              {groupNames.map((group) => (
                <div key={group}>
                  <h4 className="mb-2 border-b border-[#edf1ee] pb-2 text-xs font-bold uppercase tracking-wide text-[#708279]">
                    {group}
                  </h4>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {permissions
                      .filter((permission) => permission.group === group)
                      .map((permission) => {
                        const checked = creating
                          ? draft.permissions.includes(permission.key)
                          : current.permissions.includes(permission.key);
                        return (
                          <label
                            key={permission.key}
                            className={`flex items-center gap-3 rounded-xl p-2.5 ${current?.name === "admin" && !creating ? "cursor-not-allowed opacity-70" : "cursor-pointer hover:bg-[#f5f8f5]"}`}
                          >
                            <input
                              type="checkbox"
                              disabled={current?.name === "admin" && !creating}
                              checked={checked}
                              onChange={() =>
                                creating
                                  ? setDraft({
                                      ...draft,
                                      permissions: checked
                                        ? draft.permissions.filter(
                                            (key) => key !== permission.key,
                                          )
                                        : [
                                            ...draft.permissions,
                                            permission.key,
                                          ],
                                    })
                                  : togglePermission(permission.key)
                              }
                              className="h-4 w-4 accent-[#247343]"
                            />
                            <span className="text-sm text-[#43564a]">
                              {permission.label}
                            </span>
                          </label>
                        );
                      })}
                  </div>
                </div>
              ))}
              <div className="flex justify-end border-t border-[#edf1ee] pt-4">
                <button
                  disabled={saving}
                  onClick={saveRole}
                  className="rounded-xl bg-[#14532d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1e6a3b] disabled:opacity-60"
                >
                  {saving
                    ? "Saving…"
                    : creating
                      ? "Create role"
                      : "Save permissions"}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
