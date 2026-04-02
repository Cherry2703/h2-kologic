import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { motion } from 'framer-motion';
import { 
  FiUser, FiMail, FiPhone, FiCalendar, 
  FiMapPin, FiBriefcase, FiHash, FiShield, 
  FiCreditCard, FiActivity, FiMap, FiPhoneCall, 
  FiBookOpen, FiAward, FiArrowUpRight, FiUmbrella,
  FiFileText, FiTarget, FiSmartphone
} from 'react-icons/fi';

const SectionHeader = ({ icon, title, color }) => (
  <div className="flex items-center gap-3 mb-6 px-2">
    <div className={`p-2 rounded-xl bg-${color}-500/10 text-${color}-600 dark:text-${color}-400`}>
      {icon}
    </div>
    <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-[0.2em] italic">{title}</h2>
  </div>
);

const InfoItem = ({ icon, label, value }) => (
  <div className="flex items-start gap-4 p-5 rounded-[28px] bg-white dark:bg-white/5 border border-slate-100 dark:border-white/10 transition-all hover:shadow-xl hover:shadow-primary-500/5 group">
    <div className="p-3 rounded-2xl bg-slate-50 dark:bg-white/10 text-slate-400 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-all group-hover:scale-110">
      {icon}
    </div>
    <div className="overflow-hidden">
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1.5">{label}</p>
      <p className="text-slate-900 dark:text-white font-bold text-sm truncate">{value || 'Not Provided'}</p>
    </div>
  </div>
);

const ProfilePage = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await axios.get('/api/users/profile');
        setProfile(data);
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (loading) return (
    <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
      <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest animate-pulse">Syncing Employee Ledger</p>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in duration-1000 pb-20">
      {/* Header Profile Card */}
      <div className="glass p-10 rounded-[48px] relative overflow-hidden border border-white/20 shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary-500/5 rounded-full -mr-40 -mt-40"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/5 rounded-full -ml-32 -mb-32"></div>
        
        <div className="flex flex-col md:flex-row items-center gap-10 relative z-10 text-center md:text-left">
          <div className="relative group">
            <div className="w-40 h-40 bg-gradient-to-br from-primary-400 to-primary-600 rounded-[42px] flex items-center justify-center text-white text-6xl font-black shadow-2xl shadow-primary-500/20 group-hover:rotate-6 transition-transform">
              {profile?.photo ? (
                <img src={`/api/uploads/${profile.photo}`} className="w-full h-full object-cover rounded-[42px]" alt="pfp" />
              ) : (
                profile?.firstName[0]
              )}
            </div>
            <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-white dark:bg-slate-900 rounded-2xl flex items-center justify-center shadow-xl border border-slate-100 dark:border-white/10 text-emerald-500">
               <FiShield size={24} />
            </div>
          </div>
          
          <div className="space-y-4">
            <h1 className="text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">
              {profile?.firstName} <span className="text-primary-600">{profile?.lastName}</span>
            </h1>
            <div className="flex flex-wrap justify-center md:justify-start gap-3 items-center">
              <span className="px-5 py-2 rounded-2xl bg-primary-600 text-white text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-primary-500/30">
                {profile?.role}
              </span>
              <span className="px-5 py-2 rounded-2xl bg-emerald-500/10 text-emerald-600 text-[10px] font-black uppercase tracking-[0.2em] border border-emerald-500/20">
                {profile?.employeeId}
              </span>
              <span className="px-5 py-2 rounded-2xl bg-amber-500/10 text-amber-600 text-[10px] font-black uppercase tracking-[0.2em] border border-amber-500/20">
                {profile?.status}
              </span>
            </div>
            <p className="text-xl font-bold text-slate-400 uppercase tracking-widest pt-2 flex items-center gap-2">
              <FiBriefcase className="text-primary-500" /> {profile?.designation} <span className="text-slate-300">•</span> {profile?.department}
            </p>
          </div>
        </div>
      </div>

      {/* Profile Detail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Left Column - Personal & Contact (8/12) */}
        <div className="lg:col-span-8 space-y-12">
          
          {/* Identity & Basic */}
          <section>
            <SectionHeader icon={<FiUser />} title="Personal Profile" color="primary" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InfoItem icon={<FiCalendar />} label="Date of Birth" value={profile?.dateOfBirth} />
              <InfoItem icon={<FiTarget />} label="Gender" value={profile?.gender} />
              <InfoItem icon={<FiActivity />} label="Blood Group" value={profile?.bloodGroup} />
              <InfoItem icon={<FiUmbrella />} label="Marital Status" value={profile?.maritalStatus} />
            </div>
          </section>

          {/* Contact Logic */}
          <section>
            <SectionHeader icon={<FiPhoneCall />} title="Communication Channels" color="emerald" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InfoItem icon={<FiMail />} label="Primary Email" value={profile?.email} />
              <InfoItem icon={<FiMail />} label="Alternate Email" value={profile?.alternateEmail} />
              <InfoItem icon={<FiSmartphone />} label="Mobile Number" value={profile?.phone} />
              <InfoItem icon={<FiPhone />} label="Secondary Phone" value={profile?.alternatePhone} />
            </div>
          </section>

          {/* Addresses */}
          <section>
            <SectionHeader icon={<FiMap />} title="Location Mapping" color="sky" />
            <div className="grid grid-cols-1 gap-4">
               <InfoItem icon={<FiMapPin />} label="Present Address" value={profile?.currentAddress} />
               <InfoItem icon={<FiMap />} label="Permanent Address" value={profile?.permanentAddress} />
               <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                 <InfoItem icon={<FiMapPin size={14}/>} label="City" value={profile?.city} />
                 <InfoItem icon={<FiMapPin size={14}/>} label="State" value={profile?.state} />
                 <InfoItem icon={<FiMapPin size={14}/>} label="Country" value={profile?.country} />
                 <InfoItem icon={<FiHash size={14}/>} label="Pincode" value={profile?.pincode} />
               </div>
            </div>
          </section>

          {/* Previous Employment */}
          <section>
            <SectionHeader icon={<FiArrowUpRight />} title="Career Progression" color="indigo" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <InfoItem icon={<FiBriefcase />} label="Previous Employer" value={profile?.previousCompanyName} />
               <InfoItem icon={<FiAward />} label="Last Designation" value={profile?.previousDesignation} />
               <InfoItem icon={<FiCalendar />} label="Tenure From" value={profile?.previousFromDate} />
               <InfoItem icon={<FiCalendar />} label="Tenure To" value={profile?.previousToDate} />
            </div>
          </section>

          {/* Education */}
          <section>
            <SectionHeader icon={<FiBookOpen />} title="Academic Ledger" color="rose" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <InfoItem icon={<FiBookOpen />} label="Highest Qualification" value={profile?.degree} />
               <InfoItem icon={<FiAward />} label="Specialization" value={profile?.degreeName} />
               <InfoItem icon={<FiCalendar />} label="Batch Start" value={profile?.educationFrom} />
               <InfoItem icon={<FiCalendar />} label="Batch End" value={profile?.educationTo} />
               <div className="md:col-span-2">
                 <InfoItem icon={<FiTarget />} label="Grade/Percentage" value={profile?.marksOrGrade} />
               </div>
            </div>
          </section>
        </div>

        {/* Right Column - Work, Bank, Govt (4/12) */}
        <div className="lg:col-span-4 space-y-12">
          
          {/* Work Life */}
          <section>
            <SectionHeader icon={<FiBriefcase />} title="System Metadata" color="amber" />
            <div className="space-y-4">
               <InfoItem icon={<FiTarget />} label="Employment Type" value={profile?.employmentType} />
               <InfoItem icon={<FiCalendar />} label="Onboarding Date" value={profile?.dateOfJoining} />
               <InfoItem icon={<FiUser />} label="Hierarchy Reports To" value={profile?.reportsToId ? 'Assigned (View in Team)' : 'Senior Management'} />
            </div>
          </section>

          {/* Government IDs */}
          <section>
            <SectionHeader icon={<FiCreditCard />} title="Identity Proofs" color="primary" />
            <div className="space-y-4">
               <InfoItem icon={<FiFileText />} label="PAN Identification" value={profile?.panNumber} />
               <InfoItem icon={<FiFileText />} label="Aadhar ID" value={profile?.aadharNumber} />
               <InfoItem icon={<FiFileText />} label="Passport Number" value={profile?.passportNumber} />
            </div>
          </section>

          {/* Banking Details */}
          <section>
            <SectionHeader icon={<FiCreditCard />} title="Treasury Assets" color="emerald" />
            <div className="space-y-4">
               <InfoItem icon={<FiBriefcase />} label="Financial Institution" value={profile?.bankName} />
               <InfoItem icon={<FiCreditCard />} label="Asset Ledger #" value={profile?.accountNumber} />
               <InfoItem icon={<FiHash />} label="Clearing Code (IFSC)" value={profile?.ifscCode} />
            </div>
          </section>

          {/* Emergency Protocols */}
          <section>
            <SectionHeader icon={<FiUmbrella />} title="Emergency Ops" color="rose" />
            <div className="space-y-4 p-6 rounded-[32px] bg-rose-500/5 border-2 border-dashed border-rose-500/20">
               <div className="space-y-4">
                 <InfoItem icon={<FiUser />} label="Primary Kin" value={profile?.emergencyContactName} />
                 <InfoItem icon={<FiArrowUpRight />} label="Relation" value={profile?.emergencyContactRelation} />
                 <InfoItem icon={<FiSmartphone />} label="Emergency Signal #" value={profile?.emergencyContactPhone} />
               </div>
            </div>
          </section>

          {/* Security Alert Log Info */}
          <div className="p-8 rounded-[40px] bg-slate-900 text-white shadow-2xl relative overflow-hidden">
             <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full -mr-12 -mt-12"></div>
             <FiShield className="text-primary-500 mb-6" size={40} />
             <h3 className="text-xl font-black uppercase italic tracking-tighter mb-2">Encrypted Ledger</h3>
             <p className="text-xs text-slate-400 font-bold leading-relaxed">
               All modifications to your professional record are logged with a cryptographic timestamp. Role-Based Access Control (RBAC) level 04 is currently active.
             </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ProfilePage;
