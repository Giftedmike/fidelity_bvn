"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Screenshot {
  id: string;
  bvn: string;
  staffId: string;
  transactionType: string;
  timestamp: string;
  createdAt: string;
  hasImage: boolean;
}

export default function ScreenshotsPage() {
  const router = useRouter();
  const [screenshots, setScreenshots] = useState<Screenshot[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState(false);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    checkAuthorization();
  }, []);

  const checkAuthorization = async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      
      if (!data.ok || !data.user) {
        router.push("/login");
        return;
      }

      const allowedRoles = ['head_of_operations', 'auditor'];
      if (!allowedRoles.includes(data.user.role)) {
        alert("Access Denied: You don't have permission to view this page.");
        router.push("/dashboard");
        return;
      }

      setAuthorized(true);
      fetchScreenshots();
    } catch (err) {
      console.error("Authorization check failed:", err);
      router.push("/login");
    }
  };

  const fetchScreenshots = async () => {
    try {
      const res = await fetch("/api/screenshots/list");
      const data = await res.json();
      if (data.ok) {
        setScreenshots(data.screenshots);
      }
    } catch (err) {
      console.error("Failed to fetch screenshots:", err);
    } finally {
      setLoading(false);
    }
  };

  const viewImage = async (id: string) => {
    setImageLoading(true);
    try {
      // Get current user info to log the access
      const userRes = await fetch("/api/auth/me");
      const userData = await userRes.json();
      
      // Log the view access
      if (userData.ok && userData.user) {
        await fetch("/api/logs/access", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            staffId: userData.user.staffId,
            role: userData.user.role,
            action: "view_screenshot",
            timestamp: new Date().toISOString(),
          }),
        });
      }

      const res = await fetch(`/api/screenshots/${id}`);
      const data = await res.json();
      if (data.ok) {
        setSelectedImage(data.screenshot.imageData);
      }
    } catch (err) {
      console.error("Failed to fetch image:", err);
      alert("Failed to load image");
    } finally {
      setImageLoading(false);
    }
  };

  const downloadImage = (imageData: string, bvn: string) => {
    const link = document.createElement("a");
    link.href = imageData;
    link.download = `BVN-${bvn}-${Date.now()}.png`;
    link.click();
  };

  if (loading || !authorized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            BVN Validation Screenshots
          </h1>
          <button
            onClick={() => router.push("/dashboard")}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg"
          >
            Back to Dashboard
          </button>
        </div>

        {screenshots.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-gray-600">No screenshots found.</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    BVN
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Staff ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Transaction Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created At
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {screenshots.map((screenshot) => (
                  <tr key={screenshot.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {screenshot.bvn}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {screenshot.staffId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {screenshot.transactionType?.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(screenshot.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => viewImage(screenshot.id)}
                        className="text-blue-600 hover:text-blue-900 mr-4"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Image Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="bg-white rounded-lg max-w-6xl max-h-[90vh] overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex justify-between items-center">
              <h3 className="text-lg font-semibold">Screenshot Preview</h3>
              <div className="flex gap-2">
                <button
                  onClick={() => downloadImage(selectedImage, "screenshot")}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg"
                >
                  Download
                </button>
                <button
                  onClick={() => setSelectedImage(null)}
                  className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-semibold rounded-lg"
                >
                  Close
                </button>
              </div>
            </div>
            <div className="p-4">
              <img
                src={selectedImage}
                alt="BVN Screenshot"
                className="w-full h-auto"
              />
            </div>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {imageLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8">
            <p className="text-lg">Loading image...</p>
          </div>
        </div>
      )}
    </div>
  );
}
