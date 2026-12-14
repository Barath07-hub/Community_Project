import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="vc-card p-10 max-w-md w-full text-center">
        <p className="text-sm font-extrabold text-[#14533C] mb-1">404</p>
        <h1 className="text-2xl font-extrabold text-[#0F3D2E] mb-2">Page Not Found</h1>
        <p className="text-sm text-slate-600 mb-6">
          The page you requested could not be found on the VendorConnect portal.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold vc-btn-primary"
        >
          <ArrowLeft className="w-4 h-4" /> Return Home
        </Link>
      </div>
    </div>
  );
}
