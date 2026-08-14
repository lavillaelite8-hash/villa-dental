import React, { useState, useEffect, useRef } from 'react';
import { Search, Check, User } from 'lucide-react';
import { Patient } from '../types';

interface PatientSearchSelectProps {
  patients: Patient[];
  selectedPatientId: string;
  onSelectPatient: (patientId: string) => void;
  label?: string;
  placeholder?: string;
  required?: boolean;
}

export const PatientSearchSelect: React.FC<PatientSearchSelectProps> = ({
  patients,
  selectedPatientId,
  onSelectPatient,
  label = 'المريض:',
  placeholder = 'ابحث باسم المريض أو الكود أو رقم الهاتف...',
  required = false
}) => {
  const selectedPatient = patients.find(p => p.id === selectedPatientId);
  const [searchTerm, setSearchTerm] = useState(selectedPatient ? selectedPatient.name : '');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync search input if selectedPatientId changes externally
  useEffect(() => {
    const found = patients.find(p => p.id === selectedPatientId);
    if (found) {
      setSearchTerm(found.name);
    } else if (!selectedPatientId) {
      setSearchTerm('');
    }
  }, [selectedPatientId, patients]);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredPatients = patients.filter(
    p =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.phone.includes(searchTerm) ||
      p.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelect = (p: Patient) => {
    onSelectPatient(p.id);
    setSearchTerm(p.name);
    setIsOpen(false);
  };

  return (
    <div className="relative font-cairo" ref={containerRef}>
      {label && <label className="block font-bold text-slate-700 mb-1 text-xs">{label}</label>}

      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
        <input
          type="text"
          value={searchTerm}
          onChange={e => {
            setSearchTerm(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          className="w-full bg-slate-50 border border-slate-300 focus:bg-white focus:border-indigo-500 rounded-lg pr-8 pl-8 py-2 text-xs text-slate-900 font-bold outline-none transition"
          required={required}
        />
        {selectedPatient && selectedPatient.name === searchTerm && (
          <Check className="w-4 h-4 text-emerald-600 absolute left-2.5 top-2.5 pointer-events-none" />
        )}
      </div>

      {/* Results Dropdown */}
      {isOpen && (
        <div className="absolute z-50 top-full mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-xl max-h-52 overflow-y-auto divide-y divide-slate-100">
          {filteredPatients.length > 0 ? (
            filteredPatients.map(p => (
              <div
                key={p.id}
                onClick={() => handleSelect(p)}
                className={`p-2.5 hover:bg-indigo-50 cursor-pointer flex items-center justify-between transition ${
                  p.id === selectedPatientId ? 'bg-indigo-50/70' : ''
                }`}
              >
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-indigo-500 shrink-0" />
                  <div>
                    <div className="font-extrabold text-slate-900 text-xs">{p.name}</div>
                    <div className="text-[10px] text-slate-500 font-semibold">هاتف: {p.phone}</div>
                  </div>
                </div>
                <span className="bg-indigo-100 text-indigo-900 text-[10px] font-black px-2 py-0.5 rounded font-mono shrink-0">
                  {p.code}
                </span>
              </div>
            ))
          ) : (
            <div className="p-3 text-center text-xs text-slate-400 font-bold">
              لا يوجد مريض مطابق للبحث "{searchTerm}"
            </div>
          )}
        </div>
      )}
    </div>
  );
};
