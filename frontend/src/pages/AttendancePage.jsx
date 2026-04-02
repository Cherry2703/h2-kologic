import React, { useState, useRef, useCallback, useEffect } from 'react';
import Webcam from 'react-webcam';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCamera, FiClock, FiCheckCircle, FiAlertCircle, FiImage } from 'react-icons/fi';
import { format } from 'date-fns';

const AttendancePage = () => {
  const { user } = useAuth();
  const webcamRef = useRef(null);
  const [imgSrc, setImgSrc] = useState(null);
  const [attendance, setAttendance] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [cameraActive, setCameraActive] = useState(false);

  useEffect(() => {
    fetchTodayAttendance();
  }, []);

  const fetchTodayAttendance = async () => {
    try {
      const today = format(new Date(), 'yyyy-MM-dd');
      const { data } = await axios.get(`/api/attendance/stats?date=${today}`);
      const myRecord = data.find(rec => rec.userId === user.id);
      if (myRecord) setAttendance(myRecord);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    }
  };

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current.getScreenshot();
    setImgSrc(imageSrc);
    setCameraActive(false);
  }, [webcamRef]);

  const dataURLtoFile = (dataurl, filename) => {
    let arr = dataurl.split(','), mime = arr[0].match(/:(.*?);/)[1],
      bstr = atob(arr[1]), n = bstr.length, u8arr = new Uint8Array(n);
    while(n--){
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, {type:mime});
  }

  const handleAction = async (type) => {
    if (!imgSrc) {
      setMessage({ type: 'error', text: 'Please capture an image first.' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const file = dataURLtoFile(imgSrc, 'attendance.jpg');
      const formData = new FormData();
      formData.append('image', file);

      const endpoint = type === 'in' ? '/api/attendance/clock-in' : '/api/attendance/clock-out';
      const { data } = await axios.post(endpoint, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setAttendance(data);
      setImgSrc(null);
      setMessage({ type: 'success', text: `Successfully clocked ${type === 'in' ? 'in' : 'out'}!` });
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || `Error clocking ${type === 'in' ? 'in' : 'out'}.` 
      });
    } finally {
      setLoading(false);
    }
  };

  const isClockedIn = attendance && attendance.clockIn;
  const isClockedOut = attendance && attendance.clockOut;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Daily Attendance</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2">
          Place your face in front of the camera and capture to clock-in or clock-out.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Camera Section */}
        <div className="glass p-6 rounded-3xl space-y-6">
          <div className="relative aspect-video bg-black rounded-2xl overflow-hidden shadow-inner border border-white/10">
            {cameraActive ? (
              <Webcam
                audio={false}
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                className="w-full h-full object-cover"
                videoConstraints={{ facingMode: "user" }}
              />
            ) : imgSrc ? (
              <img src={imgSrc} alt="captured" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 gap-4">
                <FiCamera size={48} className="opacity-20" />
                <p className="text-sm font-medium">Camera is inactive</p>
              </div>
            )}
            
            {loading && (
              <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3">
            {!cameraActive && !imgSrc && (
              <button
                onClick={() => setCameraActive(true)}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                <FiCamera /> Start Camera
              </button>
            )}

            {cameraActive && (
              <div className="flex gap-3">
                <button
                  onClick={() => setCameraActive(false)}
                  className="glass flex-1 py-3 rounded-xl font-bold text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  onClick={capture}
                  className="btn-primary flex-1 flex items-center justify-center gap-2"
                >
                  <FiCamera /> Capture Image
                </button>
              </div>
            )}

            {imgSrc && !loading && (
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => { setImgSrc(null); setCameraActive(true); }}
                  className="glass w-full py-3 rounded-xl font-bold text-slate-600 dark:text-slate-300"
                >
                  Retake Photo
                </button>
                {!isClockedIn ? (
                  <button
                    onClick={() => handleAction('in')}
                    className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 rounded-xl shadow-lg shadow-emerald-500/30 transition-all transform hover:scale-[1.02]"
                  >
                    Confirm Clock In
                  </button>
                ) : !isClockedOut ? (
                  <button
                    onClick={() => handleAction('out')}
                    className="w-full bg-rose-500 hover:bg-rose-600 text-white font-bold py-3 rounded-xl shadow-lg shadow-rose-500/30 transition-all transform hover:scale-[1.02]"
                  >
                    Confirm Clock Out
                  </button>
                ) : null}
              </div>
            )}
          </div>

          {message.text && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-4 rounded-xl flex items-center gap-3 text-sm font-medium ${
                message.type === 'success' 
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' 
                  : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
              }`}
            >
              {message.type === 'success' ? <FiCheckCircle size={18} /> : <FiAlertCircle size={18} />}
              {message.text}
            </motion.div>
          )}
        </div>

        {/* Status Section */}
        <div className="space-y-6">
          <div className="glass p-6 rounded-3xl">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <FiClock className="text-primary-500" /> Today's Status
            </h2>
            
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-white/5 rounded-2xl">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">Clock In</p>
                  <p className="text-lg font-bold text-slate-900 dark:text-white">
                    {isClockedIn ? format(new Date(attendance.clockIn), 'hh:mm:ss a') : '--:--:--'}
                  </p>
                </div>
                {isClockedIn ? (
                  <div className="w-12 h-12 rounded-xl overflow-hidden border border-white/20">
                    <img src={`/api/uploads/${attendance.clockInImage.split('/').pop()}`} alt="clockin" className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="w-12 h-12 bg-slate-200 dark:bg-white/10 rounded-xl flex items-center justify-center text-slate-400">
                    <FiImage />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-white/5 rounded-2xl">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">Clock Out</p>
                  <p className="text-lg font-bold text-slate-900 dark:text-white">
                    {isClockedOut ? format(new Date(attendance.clockOut), 'hh:mm:ss a') : '--:--:--'}
                  </p>
                </div>
                {isClockedOut ? (
                  <div className="w-12 h-12 rounded-xl overflow-hidden border border-white/20">
                    <img src={`/api/uploads/${attendance.clockOutImage.split('/').pop()}`} alt="clockout" className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="w-12 h-12 bg-slate-200 dark:bg-white/10 rounded-xl flex items-center justify-center text-slate-400">
                    <FiImage />
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-white/5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">Current Status</span>
                  <span className={`px-4 py-1 rounded-full text-xs font-bold ${
                    isClockedOut ? 'bg-emerald-500/10 text-emerald-600' : 
                    isClockedIn ? 'bg-amber-500/10 text-amber-600' : 'bg-slate-500/10 text-slate-500'
                  }`}>
                    {isClockedOut ? 'Shift Completed' : isClockedIn ? 'Working' : 'Not Started'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="glass p-6 rounded-3xl bg-primary-500 text-white shadow-xl shadow-primary-500/20">
             <h3 className="font-bold text-lg mb-2">Pro Tip</h3>
             <p className="text-sm opacity-90">
               Make sure you are in a well-lit area for better image recognition. Clock-ins are recorded daily and can be seen by your manager in real-time.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendancePage;
