import { useState } from 'react';
import { FiAlertTriangle, FiX, FiPhone } from 'react-icons/fi';
import { EMERGENCY_NUMBERS } from '../../utils';

export default function EmergencyFAB() {
  const [open, setOpen] = useState(false);
  return (
    <div className="fixed bottom-6 left-6 z-50 flex flex-col-reverse items-start gap-2">
      {open && (
        <div className="bg-white rounded-2xl shadow-xl border border-red-100 p-4 w-64 animate-slide-up">
          <h3 className="font-bold text-red-700 mb-3 flex items-center gap-2">
            <FiAlertTriangle className="w-4 h-4" />Emergency Numbers
          </h3>
          <div className="space-y-2">
            {EMERGENCY_NUMBERS.map((e) => (
              <a key={e.number + e.name} href={`tel:${e.number}`}
                className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-red-50 transition-colors group">
                <span className="flex items-center gap-2 text-sm text-slate-700">
                  <span>{e.icon}</span>{e.name}
                </span>
                <span className="font-bold text-red-600 group-hover:text-red-700">{e.number}</span>
              </a>
            ))}
          </div>
        </div>
      )}
      <button onClick={() => setOpen(!open)}
        className={`w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all duration-200 ${open ? 'bg-slate-700 rotate-45' : 'bg-red-600 hover:bg-red-700 animate-pulse-slow'}`}>
        {open ? <FiX className="text-white w-6 h-6 rotate-45" /> : <FiAlertTriangle className="text-white w-6 h-6" />}
      </button>
    </div>
  );
}
