const LoadingSpinner = ({ size = 'md', text = 'Loading...' }) => {
  const sizeMap = { sm: 'w-6 h-6', md: 'w-10 h-10', lg: 'w-16 h-16' };
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div className={`spinner ${sizeMap[size]}`} />
      {text && <p className="text-slate-500 text-sm">{text}</p>}
    </div>
  );
};

export default LoadingSpinner;
