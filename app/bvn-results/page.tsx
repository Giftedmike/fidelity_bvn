"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useRef } from "react";

export default function BVNResultsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [screenshotLoading, setScreenshotLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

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

  // Auto-capture screenshot on successful data load
  useEffect(() => {
    if (data && data.data && resultsRef.current) {
      // Wait for DOM to fully render
      const timer = setTimeout(() => {
        captureScreenshot();
      }, 1500);
      
      return () => clearTimeout(timer);
    }
  }, [data]);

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

  const captureScreenshot = async (isAuto: boolean = false) => {
    if (!resultsRef.current) return;
    
    if (!isAuto) {
      setScreenshotLoading(true);
    }
    
    try {
      // Use html2canvas with better error handling
      const html2canvas = (await import('html2canvas')).default;
      
      // Create a completely new element with inline styles instead of classes
      const element = document.createElement('div');
      element.style.cssText = `
        background-color: #ffffff;
        padding: 40px;
        width: 1200px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      `;
      
      // Clone the results content
      const content = resultsRef.current.cloneNode(true) as HTMLElement;
      
      // Strip all classes and problematic styles
      const stripClasses = (el: Element) => {
        el.removeAttribute('class');
        const style = el.getAttribute('style') || '';
        const cleanStyle = style
          .replace(/lab\([^)]*\)/g, 'rgb(255, 255, 255)')
          .replace(/color-mix\([^)]*\)/g, 'rgb(255, 255, 255)')
          .replace(/oklch\([^)]*\)/g, 'rgb(255, 255, 255)')
          .replace(/from-\w+|to-\w+/g, '');
        
        if (cleanStyle.trim()) {
          el.setAttribute('style', cleanStyle);
        } else {
          el.removeAttribute('style');
        }
        
        Array.from(el.children).forEach(child => stripClasses(child));
      };
      
      stripClasses(content);
      element.appendChild(content);
      
      // Add basic styling to the element
      element.querySelectorAll('*').forEach((el: any) => {
        const computed = window.getComputedStyle(el);
        
        // Apply computed styles as inline styles for common properties
        const inlineStyle = el.getAttribute('style') || '';
        let newStyle = inlineStyle;
        
        // Add text color if not already set
        if (!inlineStyle.includes('color:')) {
          const color = computed.color;
          if (color && color !== 'rgba(0, 0, 0, 0)') {
            newStyle += `; color: ${color}`;
          }
        }
        
        // Add background color if not already set
        if (!inlineStyle.includes('background-color:')) {
          const bg = computed.backgroundColor;
          if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
            // Convert lab to simple color
            newStyle += `; background-color: ${bg.includes('lab') ? 'rgb(245, 245, 245)' : bg}`;
          }
        }
        
        if (newStyle.trim()) {
          el.setAttribute('style', newStyle.replace(/^;/, '').trim());
        }
      });
      
      // Create temp container
      const temp = document.createElement('div');
      temp.style.position = 'fixed';
      temp.style.top = '-9999px';
      temp.style.left = '-9999px';
      temp.appendChild(element);
      document.body.appendChild(temp);
      
      const canvas = await html2canvas(element, {
        useCORS: true,
        allowTaint: true,
        scale: 1.5,
        backgroundColor: '#ffffff',
        logging: false,
        removeContainer: true,
      });
      
      document.body.removeChild(temp);
      
      // Get the image data as base64
      const imageData = canvas.toDataURL('image/png');
      
      // Save to MongoDB
      const saveResponse = await fetch('/api/screenshots/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageData,
          bvn: bvnData.bvn,
          staffId: data.staffId,
          transactionType: data.transactionType,
          timestamp: data.timestamp,
        }),
      });
      
      const saveResult = await saveResponse.json();
      
      if (!saveResult.ok) {
        throw new Error(saveResult.error || 'Failed to save screenshot');
      }
      
      if (!isAuto) {
        setShowSuccessModal(true);
      }
    } catch (err) {
      console.error('Screenshot error:', err);
      if (!isAuto) {
        alert('Failed to save screenshot to database. Please try again.');
      }
    } finally {
      if (!isAuto) {
        setScreenshotLoading(false);
      }
    }
  };

  const handleScreenshot = () => {
    captureScreenshot(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto" ref={resultsRef}>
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
          <p className="text-center text-sm font-semibold text-blue-900 mt-3">
            Transaction Type: <span className="font-bold">{data.transactionType ? data.transactionType.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()) : "N/A"}</span>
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
        <div className="flex gap-4 justify-center flex-wrap">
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
          <button
            onClick={handleScreenshot}
            disabled={screenshotLoading}
            className="px-6 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-semibold rounded-lg"
          >
            {screenshotLoading ? "Capturing..." : "Screenshot"}
          </button>
        </div>
      </div>

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={() => setShowSuccessModal(false)}>
          <div className="bg-white rounded-lg shadow-xl p-8 max-w-md mx-4" onClick={(e) => e.stopPropagation()}>
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
                <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Screenshot Saved Successfully!
              </h3>
              <p className="text-sm text-gray-500 mb-6">
                Your BVN validation screenshot has been saved to the database.
              </p>
              <button
                onClick={() => setShowSuccessModal(false)}
                className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
