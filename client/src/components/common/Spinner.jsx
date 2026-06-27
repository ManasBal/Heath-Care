export const Spinner = ({ size = 'md', color = 'primary' }) => {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12', xl: 'w-16 h-16' };
  return (
    <div className={`${sizes[size]} animate-spin rounded-full border-4 border-slate-200 border-t-primary-500`} />
  );
};

export const PageLoader = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
    <div className="w-16 h-16 animate-spin rounded-full border-4 border-primary-100 border-t-primary-500" />
    <p className="mt-4 text-slate-500 text-sm font-medium">Loading Smart Healthcare Hub...</p>
  </div>
);

export const SectionLoader = () => (
  <div className="flex items-center justify-center py-20">
    <div className="w-10 h-10 animate-spin rounded-full border-4 border-primary-100 border-t-primary-500" />
  </div>
);
