import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { toggleEmergencyPanel } from '../../store/slices/uiSlice';
import { emergencyService } from '../../services/api';
import { FiX, FiPhone, FiAlertCircle, FiMapPin } from 'react-icons/fi';
import { MdLocalHospital } from 'react-icons/md';

const NATIONAL_EMERGENCY = [
  { name: 'Medical Emergency', number: '108', color: 'bg-red-600', icon: FiAlertCircle },
  { name: 'Police', number: '100', color: 'bg-blue-600', icon: FiPhone },
  { name: 'Fire Department', number: '101', color: 'bg-orange-600', icon: FiPhone },
  { name: 'Women Helpline', number: '1091', color: 'bg-pink-600', icon: FiPhone },
  { name: 'Child Helpline', number: '1098', color: 'bg-purple-600', icon: FiPhone },
  { name: 'Disaster Mgmt', number: '1077', color: 'bg-yellow-600', icon: FiPhone },
];

export default function EmergencyPanel() {
  const { emergencyPanelOpen } = useSelector((s) => s.ui);
  const dispatch = useDispatch();
  const [contacts, setContacts] = useState([]);
  const [location, setLocation] = useState(null);
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    if (emergencyPanelOpen) {
      emergencyService.getContacts()
        .then(({ data }) => setContacts(data.data.contacts || []))
        .catch(() => {});
    }
  }, [emergencyPanelOpen]);

  const shareLocation = () => {
    setSharing(true);
    navigator.geolocation?.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setSharing(false);
      },
      () => setSharing(false)
    );
  };

  const callNumber = (number) => { window.location.href = `tel:${number}`; };

  if (!emergencyPanelOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" onClick={() => dispatch(toggleEmergencyPanel())}>
      <div className="flex min-h-full items-start justify-end p-4 pt-20">
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
        <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm animate-slide-up" onClick={(e) => e.stopPropagation()}>
          <div className="bg-gradient-to-r from-red-600 to-red-500 p-5 rounded-t-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display font-bold text-white text-lg">Emergency SOS</h2>
                <p className="text-red-100 text-xs mt-0.5">Tap any button to call immediately</p>
              </div>
              <button onClick={() => dispatch(toggleEmergencyPanel())} className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/20"><FiX /></button>
            </div>
          </div>

          <div className="p-5">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">National Emergency Numbers</p>
            <div className="grid grid-cols-2 gap-2 mb-5">
              {NATIONAL_EMERGENCY.map(({ name, number, color, icon: Icon }) => (
                <button key={number} onClick={() => callNumber(number)} className={`${color} text-white p-3 rounded-xl flex flex-col items-center gap-1 hover:opacity-90 transition-opacity active:scale-95`}>
                  <Icon size={18} />
                  <span className="text-lg font-bold leading-none">{number}</span>
                  <span className="text-xs opacity-90 text-center leading-tight">{name}</span>
                </button>
              ))}
            </div>

            {contacts.length > 0 && (
              <>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Local Emergency Contacts</p>
                <div className="space-y-2 mb-4 max-h-40 overflow-y-auto custom-scroll">
                  {contacts.map((c) => (
                    <button key={c._id} onClick={() => callNumber(c.number)} className="w-full flex items-center gap-3 p-3 bg-slate-50 hover:bg-primary-50 rounded-xl transition-colors text-left">
                      <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center"><FiPhone size={14} className="text-red-600" /></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-800 truncate">{c.name}</p>
                        <p className="text-xs text-slate-500">{c.number}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}

            <button onClick={shareLocation} disabled={sharing} className="w-full btn-secondary text-sm justify-center gap-2">
              <FiMapPin className={sharing ? 'animate-pulse' : ''} />
              {sharing ? 'Getting Location...' : location ? `Location: ${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}` : 'Share My Location'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
