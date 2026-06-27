const StarRating = ({ rating = 0, size = 'sm', showCount = false, count = 0 }) => {
  const sizeMap = { sm: 'text-sm', md: 'text-base', lg: 'text-xl' };
  return (
    <div className="flex items-center gap-1">
      {[1,2,3,4,5].map((star) => (
        <span key={star} className={star <= Math.round(rating) ? 'text-amber-400' : 'text-slate-300'}>★</span>
      ))}
      <span className={`${sizeMap[size]} text-slate-600 ml-1`}>{rating.toFixed(1)}</span>
      {showCount && <span className="text-slate-400 text-xs">({count})</span>}
    </div>
  );
};

export default StarRating;
