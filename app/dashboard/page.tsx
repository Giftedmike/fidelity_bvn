"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<{
    id: number;
    email: string;
    staffId: string;
    bankbranch: string;
    role: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [bvn, setBvn] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [transactionType, setTransactionType] = useState("");
  const [validating, setValidating] = useState(false);
  const [error, setError] = useState("");

  const transactionOptions = [
    { value: "account_opening", label: "Account Opening" },
    { value: "fund_transfer", label: "Fund Transfer" },
    { value: "loan_application", label: "Loan Application" },
    { value: "card_issuance", label: "Card Issuance" },
    { value: "kyc_update", label: "KYC Update" },
    { value: "other", label: "Other" },
  ];

  useEffect(() => {
    // Fetch user data from server (reads HttpOnly cookie)
    const fetchUser = async () => {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (data.ok && data.user) {
          setUser(data.user);
          // Redirect auditors and head_of_operations directly to screenshots page
          if (data.user.role === 'head_of_operations' || data.user.role === 'auditor') {
            router.push("/screenshots");
          }
        }
      } catch (err) {
        console.error("Failed to fetch user", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  const handleBVNSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setValidating(true);

    // Ensure user is loaded and transaction type is selected
    if (!user || !user.staffId) {
      setError("User information not loaded. Please refresh the page.");
      setValidating(false);
      return;
    }

    if (!transactionType) {
      setError("Please select a transaction type.");
      setValidating(false);
      return;
    }

    try {
      const res = await fetch("/api/bvn/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bvn, dateOfBirth }),
      });

      const data = await res.json();
      if (res.ok && data.ok) {
        // Validation successful — navigate to results page with data and staff info
        const resultData = { ...data, staffId: user.staffId, transactionType };
        console.log("Result data being sent:", resultData);
        router.push(
          `/bvn-results?data=${encodeURIComponent(JSON.stringify(resultData))}`
        );
      } else {
        setError(data.error || "Validation failed");
      }
    } catch (err) {
      console.error("BVN validation error", err);
      setError("An error occurred during validation");
    } finally {
      setValidating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-center font-bold text-5xl p-6">Tech Bank Plc</h1>
        <div className="flex justify-between items-center mb-8">
            
          <h1 className="text-3xl font-bold text-gray-900">
            BVN Verification Dashboard
          </h1>
          <div className="flex gap-2">
            {(user?.role === 'head_of_operations' || user?.role === 'auditor') && (
              <button
                onClick={() => router.push("/screenshots")}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg"
              >
                View Screenshots
              </button>
            )}
            {user?.role === 'head_of_operations' && (
              <button
                onClick={() => router.push("/audit-logs")}
                className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-lg"
              >
                Access Logs
              </button>
            )}
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Welcome Card */}
        <div className="bg-white rounded-lg shadow-md p-8 mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Welcome</h2>
          <p className="text-gray-600 mb-2">
            <strong>Logged in as:</strong> {user?.email}
          </p>
          <p className="text-gray-600">
            <strong>Staff ID:</strong> {user?.staffId}
          </p>
          <p className="text-gray-600">
            <strong>Bank Branch:</strong> {user?.bankbranch}
          </p>
        </div>

        {/* Transaction Type Selection - Only for staff */}
        {user?.role === 'staff' && (
          <div className="bg-white rounded-lg shadow-md p-8 mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">Transaction Type</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Transaction Type
              </label>
              <select
                value={transactionType}
                onChange={(e) => setTransactionType(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">-- Please Select --</option>
                {transactionOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* BVN Validation Form - Only for staff */}
        {user?.role === 'staff' && (
          <div className="bg-white rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              Validate BVN
            </h2>
          <form className="space-y-6" onSubmit={handleBVNSubmit}>
            {error && (
              <div className="text-sm text-red-600 bg-red-50 p-3 rounded">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                BVN Number
              </label>
              <input
                type="text"
                placeholder="Enter BVN (11 digits)"
                value={bvn}
                onChange={(e) => setBvn(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                maxLength={11}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date of Birth
              </label>
              <input
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                required
              />
            </div>

            <button
              type="submit"
              disabled={validating}
              className={`w-full py-2 px-4 rounded-lg text-white font-semibold ${
                validating
                  ? "bg-emerald-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-600 hover:to-blue-600"
              }`}
            >
              {validating ? "Validating..." : "Validate BVN"}
            </button>
          </form>
        </div>
        )}
      </div>
    </div>
  );
}
