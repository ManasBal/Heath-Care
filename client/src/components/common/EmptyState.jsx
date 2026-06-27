const EmptyState = ({ icon = '🔍', title, message, action }) => (
  <div className="text-center py-16 px-4">
    <div className="text-5xl mb-4">{icon}</div>
    <h3 className="text-lg font-semibold text-slate-700 mb-2">{title}</h3>
    {message && <p className="text-slate-500 mb-6 max-w-sm mx-auto">{message}</p>}
    {action && <div>{action}</div>}
  </div>
);

export default EmptyState;
