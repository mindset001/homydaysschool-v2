import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Loader from "../../shared/Loader";
import { showErrorToast, showSuccessToast } from "../../shared/ToastNotification";
import { getUser } from "../../utils/authTokens";
import {
  AdminAccount,
  PermissionArea,
  createAdminAccount,
  getAdmins,
  getPermissionAreas,
  resetAdminAccountPassword,
  updateAdminAccount,
} from "../../services/api/calls/adminApis";

const emptyForm = { firstName: "", lastName: "", email: "", password: "", adminTitle: "", permissions: [] as string[] };

const PermissionPicker: React.FC<{
  areas: PermissionArea[];
  value: string[];
  onChange: (v: string[]) => void;
}> = ({ areas, value, onChange }) => (
  <div className="grid sm:grid-cols-2 gap-2">
    {areas.map((a) => (
      <label key={a.key} className="flex items-start gap-2 border rounded-lg p-2 cursor-pointer hover:bg-gray-50">
        <input
          type="checkbox"
          className="mt-1"
          checked={value.includes(a.key)}
          onChange={(e) =>
            onChange(e.target.checked ? [...value, a.key] : value.filter((k) => k !== a.key))
          }
        />
        <span>
          <span className="block text-[13px] font-semibold text-gray-700">{a.label}</span>
          <span className="block text-[11px] text-gray-500">{a.description}</span>
        </span>
      </label>
    ))}
  </div>
);

const AdminManagement: React.FC = () => {
  const qc = useQueryClient();
  let isSuper = false;
  try { isSuper = (getUser() as any)?.adminLevel === "super"; } catch { /* ignore */ }

  const areasQ = useQuery({ queryKey: ["admin-areas"], queryFn: getPermissionAreas, enabled: isSuper });
  const adminsQ = useQuery({ queryKey: ["admins"], queryFn: getAdmins, enabled: isSuper });
  const areas: PermissionArea[] = areasQ.data?.data?.areas ?? [];
  const admins: AdminAccount[] = adminsQ.data?.data?.admins ?? [];

  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<AdminAccount | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editPerms, setEditPerms] = useState<string[]>([]);

  const refresh = () => qc.invalidateQueries({ queryKey: ["admins"] });
  const onErr = (e: any) => showErrorToast(e?.response?.data?.message || "Something went wrong");

  const createM = useMutation({
    mutationFn: createAdminAccount,
    onSuccess: () => { showSuccessToast("Admin account created"); setForm(emptyForm); refresh(); },
    onError: onErr,
  });
  const updateM = useMutation({
    mutationFn: ({ id, data }: { id: string; data: object }) => updateAdminAccount(id, data),
    onSuccess: () => { showSuccessToast("Admin updated"); setEditing(null); refresh(); },
    onError: onErr,
  });
  const resetM = useMutation({
    mutationFn: ({ id, pw }: { id: string; pw: string }) => resetAdminAccountPassword(id, pw),
    onSuccess: () => showSuccessToast("Password reset"),
    onError: onErr,
  });

  if (!isSuper) {
    return <div className="p-6 text-sm text-gray-500">Only the super admin can manage admin accounts.</div>;
  }
  if (adminsQ.isLoading || areasQ.isLoading) return <Loader />;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password.length < 8) return showErrorToast("Password must be at least 8 characters");
    createM.mutate(form);
  };

  const openEdit = (a: AdminAccount) => {
    setEditing(a);
    setEditTitle(a.adminTitle);
    setEditPerms(a.permissions);
  };

  return (
    <div className="p-4 md:p-6 font-Poppins space-y-8">
      <h1 className="text-[18px] font-semibold text-gray-800">Admin Management</h1>

      <form onSubmit={submit} className="border rounded-xl p-4 bg-white space-y-4">
        <h2 className="text-[15px] font-semibold text-gray-700">Create admin account</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {([
            ["firstName", "First name"],
            ["lastName", "Last name"],
            ["email", "Email"],
            ["password", "Password (min 8 characters)"],
            ["adminTitle", "Level name (e.g. Finance Admin)"],
          ] as const).map(([k, label]) => (
            <input
              key={k}
              required={k !== "adminTitle"}
              type={k === "password" ? "password" : k === "email" ? "email" : "text"}
              placeholder={label}
              value={(form as any)[k]}
              onChange={(e) => setForm({ ...form, [k]: e.target.value })}
              className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-clr1"
            />
          ))}
        </div>
        <div>
          <p className="text-[13px] font-semibold text-gray-700 mb-2">What can this admin access?</p>
          <PermissionPicker areas={areas} value={form.permissions} onChange={(v) => setForm({ ...form, permissions: v })} />
        </div>
        <button
          type="submit"
          disabled={createM.isPending}
          className="bg-clr1 text-white text-sm font-semibold px-4 py-2 rounded-lg disabled:opacity-50"
        >
          {createM.isPending ? "Creating..." : "Create admin"}
        </button>
      </form>

      <div className="space-y-3">
        <h2 className="text-[15px] font-semibold text-gray-700">Admins ({admins.length})</h2>
        {admins.map((a) => (
          <div key={a.id} className="border rounded-xl p-3 bg-white flex flex-wrap gap-3 justify-between items-center">
            <div>
              <p className="text-[14px] font-semibold text-gray-800">
                {a.firstName} {a.lastName}{" "}
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                  {a.adminLevel === "super" ? "Super Admin" : a.adminTitle || (a.adminLevel === "legacy" ? "Full access (not yet limited)" : "Admin")}
                </span>
                {!a.isActive && <span className="ml-2 text-[11px] text-red-500">Deactivated</span>}
              </p>
              <p className="text-[12px] text-gray-500">{a.email}</p>
              {a.adminLevel !== "super" && (
                <p className="text-[11px] text-gray-400 mt-1">
                  Access: {a.permissions.length ? a.permissions.join(", ") : "none"}
                </p>
              )}
            </div>
            {a.adminLevel !== "super" && (
              <div className="flex gap-2 text-[12px]">
                <button onClick={() => openEdit(a)} className="border px-3 py-1.5 rounded-lg hover:border-clr1">Edit access</button>
                <button
                  onClick={() => {
                    const pw = window.prompt(`New password for ${a.email} (min 8 characters)`);
                    if (pw) resetM.mutate({ id: a.id, pw });
                  }}
                  className="border px-3 py-1.5 rounded-lg hover:border-clr1"
                >
                  Reset password
                </button>
                <button
                  onClick={() => updateM.mutate({ id: a.id, data: { isActive: !a.isActive } })}
                  className="border px-3 py-1.5 rounded-lg hover:border-red-400"
                >
                  {a.isActive ? "Deactivate" : "Activate"}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-5 w-full max-w-lg space-y-4 max-h-[90vh] overflow-auto">
            <h3 className="text-[15px] font-semibold">Edit access — {editing.firstName} {editing.lastName}</h3>
            <input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder="Level name"
              className="border rounded-lg px-3 py-2 text-sm w-full"
            />
            <PermissionPicker areas={areas} value={editPerms} onChange={setEditPerms} />
            <div className="flex justify-end gap-2">
              <button onClick={() => setEditing(null)} className="border px-3 py-2 rounded-lg text-sm">Cancel</button>
              <button
                onClick={() => updateM.mutate({ id: editing.id, data: { adminTitle: editTitle, permissions: editPerms } })}
                className="bg-clr1 text-white px-4 py-2 rounded-lg text-sm font-semibold"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminManagement;
