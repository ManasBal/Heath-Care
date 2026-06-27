export default function PageHeader({ title, subtitle, children }) {
  return (
    <div className="bg-gradient-to-r from-blue-600 to-blue-500 text-white py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold font-heading mb-2">{title}</h1>
        {subtitle && <p className="text-blue-100 text-lg mt-1">{subtitle}</p>}
        {children}
      </div>
    </div>
  );
}
