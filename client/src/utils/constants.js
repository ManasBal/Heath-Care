export const SPECIALIZATIONS = [
  'General Physician','Cardiologist','Dermatologist','Neurologist','Orthopedic Surgeon',
  'Gynecologist','Pediatrician','Ophthalmologist','ENT Specialist','Psychiatrist',
  'Oncologist','Endocrinologist','Gastroenterologist','Pulmonologist','Urologist',
  'Nephrologist','Rheumatologist','Hematologist','Radiologist','Dentist',
  'Physiotherapist','Dietitian','Psychologist','Anesthesiologist','Plastic Surgeon','Sexologist'
];

export const HOSPITAL_TYPES = [
  { value: 'government', label: 'Government Hospital' },
  { value: 'private', label: 'Private Hospital' },
  { value: 'trust', label: 'Trust Hospital' },
  { value: 'clinic', label: 'Clinic' },
  { value: 'multispecialty', label: 'Multispecialty Hospital' },
  { value: 'super_specialty', label: 'Super Specialty Hospital' },
];

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

export const EMERGENCY_NUMBERS = [
  { name: 'Ambulance (National)', number: '108', type: 'ambulance', color: '#ef4444', icon: '🚑' },
  { name: 'Police', number: '100', type: 'police', color: '#3b82f6', icon: '👮' },
  { name: 'Fire Department', number: '101', type: 'fire', color: '#f97316', icon: '🚒' },
  { name: 'Women Helpline', number: '1091', type: 'women_helpline', color: '#ec4899', icon: '👩' },
  { name: 'Child Helpline', number: '1098', type: 'child_helpline', color: '#8b5cf6', icon: '👶' },
  { name: 'Disaster Management', number: '1070', type: 'disaster', color: '#64748b', icon: '⚠️' },
];

export const APPOINTMENT_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled', 'no_show'];

export const ROLES = ['user', 'doctor', 'hospital_manager', 'pharmacy_owner', 'admin'];

export const ITEMS_PER_PAGE = 12;
