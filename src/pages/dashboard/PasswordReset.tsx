import React, { useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import Loader from "../../shared/Loader";
import { getAllStudents, getStaffs } from "../../services/api/calls/getApis";
import { adminResetPassword } from "../../services/api/calls/postApis";
import { showErrorToast, showSuccessToast } from "../../shared/ToastNotification";

type Tab = "staff" | "student";

interface Row {
  id: string;
  name: string;
  sub: string;
}

const PasswordReset: React.FC = () => {
  const [tab, setTab] = useState<Tab>("staff");
  const [search, setSearch] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);

  const staffQ = useQuery({ queryKey: ["pwreset-staff"], queryFn: getStaffs });
  const studentQ = useQuery({ queryKey: ["pwreset-students"], queryFn: getAllStudents });

  const rows: Row[] = useMemo(() => {
    const list: any[] =
      (tab === "staff" ? staffQ.data?.data?.staff : studentQ.data?.data?.students) ?? [];
    const q = search.trim().toLowerCase();
    return list
      .map((x) => ({
        id: x._id as string,
        name: `${x.userId?.firstName ?? ""} ${x.userId?.lastName ?? ""}`.trim(),
        sub:
          tab === "staff"
            ? x.userId?.email ?? ""
            : `${x.studentId ?? ""}${x.class ? ` · ${x.class}` : ""}`,
      }))
      .filter((r) => !q || r.name.toLowerCase().includes(q) || r.sub.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [tab, search, staffQ.data, studentQ.data]);

  const mutation = useMutation({
    mutationFn: adminResetPassword,
    onSuccess: (res: any) => showSuccessToast(res?.data?.message || "Password reset to default"),
    onError: (err: any) =>
      showErrorToast(err?.response?.data?.message || "Failed to reset password."),
    onSettled: () => setPendingId(null),
  });

  const handleReset = (row: Row) => {
    if (!window.confirm(`Reset ${row.name}'s password to the default?`)) return;
    setPendingId(row.id);
    mutation.mutate({ targetType: tab, targetId: row.id, useDefault: true });
  };

  const loading = tab === "staff" ? staffQ.isLoading : studentQ.isLoading;

  return (
    <div className="p-4 md:p-6 max-w-3xl">
      <h1 className="text-xl font-semibold mb-1">Reset Passwords</h1>
      <p className="text-sm text-gray-600 mb-4">
        Resets an account to its default password:{" "}
        {tab === "staff"
          ? "the staff member's phone number (or Staff@123 if none is set)."
          : "Student@123."}{" "}
        The user is signed out and should change it after logging in.
      </p>

      <div className="flex gap-2 mb-3">
        {(["staff", "student"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => {
              setTab(t);
              setSearch("");
            }}
            className={`px-4 py-1.5 rounded-full text-sm border ${
              tab === t ? "bg-[#F97316] text-white border-[#F97316]" : "bg-white text-gray-700"
            }`}
          >
            {t === "staff" ? "Staff" : "Students"}
          </button>
        ))}
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder={`Search ${tab === "staff" ? "staff" : "students"}...`}
        className="w-full border rounded-md px-3 py-2 text-sm mb-3"
      />

      {loading ? (
        <Loader />
      ) : rows.length === 0 ? (
        <p className="text-sm text-gray-500">No results.</p>
      ) : (
        <ul className="divide-y border rounded-md bg-white">
          {rows.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 px-3 py-2">
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{r.name || "Unnamed"}</p>
                <p className="text-xs text-gray-500 truncate">{r.sub}</p>
              </div>
              <button
                onClick={() => handleReset(r)}
                disabled={pendingId === r.id}
                className="shrink-0 text-xs px-3 py-1.5 rounded-md border border-[#F97316] text-[#F97316] hover:bg-[#F97316] hover:text-white disabled:opacity-50"
              >
                {pendingId === r.id ? "Resetting..." : "Reset to default"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default PasswordReset;
