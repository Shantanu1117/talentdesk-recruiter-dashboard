import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { Button } from '../components/common/Button';

export const NotFoundPage = () => (
  <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 shadow-xs">
      <Compass className="h-6 w-6" />
    </div>
    <h1 className="mt-4 text-2xl font-semibold text-slate-900">Page not found</h1>
    <p className="mt-1.5 max-w-md text-sm text-slate-500">
      The workspace page you are looking for does not exist or may have moved.
    </p>
    <Link to="/" className="mt-6">
      <Button>
        <ArrowLeft className="h-4 w-4" />
        Back to Overview
      </Button>
    </Link>
  </div>
);
