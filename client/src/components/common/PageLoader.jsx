import LoadingSpinner from './LoadingSpinner';
export default function PageLoader() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
      <LoadingSpinner size="lg" />
      <p className="text-slate-500 text-sm">Loading...</p>
    </div>
  );
}
