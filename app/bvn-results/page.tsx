"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function BVNResultsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const dataParam = searchParams.get("data");
      if (dataParam) {
        const parsed = JSON.parse(decodeURIComponent(dataParam));
        setData(parsed);
      }
    } catch (err) {
      console.error("Failed to parse results data", err);
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!data || !data.data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">
            No validation data found
          </h1>
          <button
            onClick={() => router.back()}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const bvnData = data.data;
  const timestamp = new Date(data.timestamp);
  const formattedTime = timestamp.toLocaleString("en-NG", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    timeZone: "Africa/Lagos",
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-center font-bold text-5xl p-6 text-gray-900">
            Tech Bank Plc
          </h1>
          <h2 className="text-center text-3xl font-bold text-gray-900">
            BVN Validation Results
          </h2>
        </div>

        {/* Timestamp Card */}
        <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-6 mb-8">
          <p className="text-center text-sm font-semibold text-blue-900">
            Validation Timestamp
          </p>
          <p className="text-center text-lg font-bold text-blue-900 mt-2">
            {formattedTime}
          </p>
          <p className="text-center text-sm font-semibold text-blue-900 mt-4">
            Validated by Staff ID: <span className="font-bold">{data.staffId || "N/A"}</span>
          </p>
        </div>

        {/* BVN Information Card */}
        <div className="bg-white rounded-lg shadow-md p-8 mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6 border-b-2 border-emerald-500 pb-4">
            Personal Information
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                First Name
              </label>
              <p className="text-lg font-semibold text-gray-900">
                {bvnData.firstName}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Last Name
              </label>
              <p className="text-lg font-semibold text-gray-900">
                {bvnData.lastName}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                BVN
              </label>
              <p className="text-lg font-semibold text-gray-900">
                {bvnData.bvn}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date of Birth
              </label>
              <p className="text-lg font-semibold text-gray-900">
                {new Date(bvnData.dateOfBirth).toLocaleDateString("en-NG")}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Gender
              </label>
              <p className="text-lg font-semibold text-gray-900">
                {bvnData.gender}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Marital Status
              </label>
              <p className="text-lg font-semibold text-gray-900">
                {bvnData.maritalStatus}
              </p>
              
            </div>
           
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number
              </label>
              <p className="text-lg font-semibold text-gray-900">
                {bvnData.phoneNumber}
              </p>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address
              </label>
              <p className="text-lg font-semibold text-gray-900">
                {bvnData.address}
              </p>
              <img src="/bvn.png" alt="bvn image" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Enrollment Bank
              </label>
              <p className="text-lg font-semibold text-gray-900">
                {bvnData.enrollmentBank}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Enrollment Date
              </label>
              <p className="text-lg font-semibold text-gray-900">
                {new Date(bvnData.enrollmentDate).toLocaleDateString("en-NG")}
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-center">
          <button
            onClick={() => router.back()}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg"
          >
            Back to Dashboard
          </button>
          <button
            onClick={() => window.print()}
            className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg"
          >
            Print Results
          </button>
        </div>
      </div>
    </div>
  );
}
