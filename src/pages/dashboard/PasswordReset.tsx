import React, { useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import Loader from "../../shared/Loader";
import { getStudentDirectory, getStaffs } from "../../services/api/calls/getApis";
import { adminResetPassword, adminResetClassPasswords } from "../../services/api/calls/postApis";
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
  const [classFilter, setClassFilter] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);

  const staffQ = useQuery({ queryKey: ["pwreset-staff"], queryFn: getStaffs, staleTime: 1000 * 60 * 2 });
  const studentQ = useQuery({ queryKey: ["studentDirectory"], queryFn: getStudentDirectory, staleTime: 1000 * 60 * 2 });

  const classOptions: string[] = useMemo(() => {
    const list: any[] = studentQ.data?.data?.students ?? [];
    return Array.from(new Set(list.map((s) => s.class).filter(Boolean))).sort() as string[];
  }, [studentQ.data]);

  const rows: Row[] = useMemo(() => {
    const list: any[] =
      (tab === "staff" ? staffQ.data?.data?.staff : studentQ.data?.data?.students) ?? [];
    const q = search.trim().toLowerCase();
    return list
      .filter((x) => tab === "staff" || !classFilter || x.class === classFilter)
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
  }, [tab, search, classFilter, staffQ.data, studentQ.data]);

  const mutation = useMutation({
    mutationFn: adminResetPassword,
    onSuccess: (res: any) => showSuccessToast(res?.data?.message || "Password reset to default"),
    onError: (err: any) =>
      showErrorToast(err?.response?.data?.message || "Failed to reset password."),
    onSettled: () => setPendingId(null),
  });

  const classMutation = useMutation({
    mutationFn: adminResetClassPasswords,
    onSuccess: (res: any) => showSuccessToast(res?.data?.message || "Class passwords reset"),
    onError: (err: any) =>
      showErrorToast(err?.response?.data?.message || "Failed to reset class passwords."),
  });

  const handleResetClass = () => {
    if (!classFilter) return;
    if (
      !window.confirm(
        `Reset the password of ALL students in ${classFilter} to the default (Student@123)?`
      )
    )
      return;
    classMutation.mutate({ className: classFilter });
  };

  const handleReset = (row: Row) => {
    if (!window.confirm(`Reset ${row.name}'s password to the default?`)) return;
    setPendingId(row.id);
    mutation.mutate({ targetType: tab, targetId: row.id, useDefault: true });
  };

  const activeQ = tab === "staff" ? staffQ : studentQ;
  const loading = activeQ.isLoading;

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

      {tab === "student" && (
        <div className="flex flex-wrap gap-2 mb-3">
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="border rounded-md px-3 py-2 text-sm"
          >
            <option value="">All classes</option>
            {classOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button
            onClick={handleResetClass}
            disabled={!classFilter || classMutation.isPending}
            className="text-sm px-4 py-2 rounded-md bg-[#F97316] text-white disabled:opacity-40"
          >
            {classMutation.isPending
              ? "Resetting..."
              : classFilter
              ? `Reset all in ${classFilter}`
              : "Select a class to reset all"}
          </button>
        </div>
      )}

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder={`Search ${tab === "staff" ? "staff" : "students"}...`}
        className="w-full border rounded-md px-3 py-2 text-sm mb-3"
      />

      {loading ? (
        <Loader />
      ) : activeQ.isError ? (
        <p className="text-sm text-red-600">
          Failed to load {tab === "staff" ? "staff" : "students"}. Check that the backend is running and try again.
        </p>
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
