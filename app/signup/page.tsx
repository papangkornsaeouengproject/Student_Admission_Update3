'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, CheckCircle, AlertCircle, Search, User, Mail, School, Award } from 'lucide-react';
import Link from 'next/link';

interface StudentData {
  nationalId: string;
  firstName: string;
  lastName: string;
  email: string;
  birthDate: string;
  province: string;
  school: string;
  GPAX: number;
  mathScore?: number;
  scienceScore?: number;
}

export default function SignUpPage() {
  const [nationalId, setNationalId] = useState('');
  const [studentData, setStudentData] = useState<StudentData | null>(null);
  
  // ฟอร์มข้อมูล
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [province, setProvince] = useState('');
  const [school, setSchool] = useState('');
  const [gpax, setGpax] = useState('');
  const [mathScore, setMathScore] = useState('');
  const [scienceScore, setScienceScore] = useState('');
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const router = useRouter();

  const validateForm = () => {
    if (nationalId.length !== 13) {
      setError('หมายเลขประจำตัวประชาชนต้องเป็น 13 หลัก');
      return false;
    }
    if (!studentData) {
      setError('กรุณาค้นหาข้อมูลนักเรียนก่อน');
      return false;
    }
    if (!email || !email.includes('@')) {
      setError('กรุณากรอกอีเมลให้ถูกต้อง');
      return false;
    }
    if (!firstName || !lastName) {
      setError('กรุณากรอกชื่อ-นามสกุล');
      return false;
    }
    if (!birthDate) {
      setError('กรุณากรอกวันเกิด');
      return false;
    }
    if (password !== confirmPassword) {
      setError('รหัสผ่านไม่ตรงกัน');
      return false;
    }
    if (password.length < 6) {
      setError('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
      return false;
    }
    return true;
  };

  const fetchStudentInfo = async () => {
    if (nationalId.length !== 13) {
      setError('กรุณากรอกเลขประจำตัวประชาชน 13 หลักก่อนค้นหา');
      return;
    }

    setSearching(true);
    setError('');
    setStudentData(null);

    try {
      console.log('🔍 Fetching data for:', nationalId);
      
      const res = await fetch(`/api/student/get-info/${nationalId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await res.json();
      console.log('📦 Response:', data);

      if (!res.ok) {
        setError(data.message || 'ไม่พบข้อมูลนักเรียน');
        setStudentData(null);
      } else {
        setStudentData(data);
        // เติมข้อมูลลงในฟอร์ม
        setEmail(data.email || '');
        setFirstName(data.firstName || '');
        setLastName(data.lastName || '');
        setBirthDate(data.birthDate || '');
        setProvince(data.province || '');
        setSchool(data.school || '');
        setGpax(data.GPAX ? String(data.GPAX) : '');
        setMathScore(data.mathScore ? String(data.mathScore) : '');
        setScienceScore(data.scienceScore ? String(data.scienceScore) : '');
        
        setError('');
        setSuccess('✅ พบข้อมูลนักเรียน! กรุณาตรวจสอบความถูกต้อง');
        setTimeout(() => setSuccess(''), 5000);
      }
    } catch (err) {
      console.error('❌ Fetch error:', err);
      setError('เกิดข้อผิดพลาดขณะดึงข้อมูล กรุณาลองใหม่อีกครั้ง');
      setStudentData(null);
    } finally {
      setSearching(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validateForm()) return;

    setLoading(true);
    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          nationalId, 
          email, 
          password,
          firstName,
          lastName,
          birthDate,
          province,
          school,
          GPAX: parseFloat(gpax),
          mathScore: mathScore ? parseFloat(mathScore) : undefined,
          scienceScore: scienceScore ? parseFloat(scienceScore) : undefined,
        }),
      });
      const data = await response.json();

      if (response.ok) {
        setSuccess(data.message || 'สมัครสมาชิกสำเร็จ! กำลังเปลี่ยนหน้า...');
        setTimeout(() => router.push('/login'), 2000);
      } else {
        setError(data.message || 'สมัครสมาชิกไม่สำเร็จ');
      }
    } catch (err) {
      console.error(err);
      setError('เกิดข้อผิดพลาดที่ไม่คาดคิด กรุณาลองใหม่');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-blue-25 to-indigo-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-12">
            <h1 className="text-3xl font-bold text-white text-center">สมัครสมาชิก</h1>
            <p className="text-blue-100 text-center mt-2 text-sm">ระบบรับสมัครนักเรียน</p>
          </div>

          <div className="px-8 py-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* National ID Search Section */}
              <div className="bg-blue-50 p-6 rounded-xl border-2 border-blue-200">
                <label className="block text-gray-900 text-sm font-semibold mb-3 flex items-center gap-2">
                  <User size={18} className="text-blue-600" />
                  ค้นหาข้อมูลด้วยเลขประจำตัวประชาชน
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                    value={nationalId}
                    onChange={(e) => {
                      setNationalId(e.target.value.replace(/\D/g, ''));
                      if (studentData) {
                        setStudentData(null);
                        setEmail('');
                        setFirstName('');
                        setLastName('');
                        setBirthDate('');
                        setProvince('');
                        setSchool('');
                        setGpax('');
                        setMathScore('');
                        setScienceScore('');
                      }
                      setSuccess('');
                    }}
                    maxLength={13}
                    placeholder="กรอกเลขบัตรประชาชน 13 หลัก"
                  />
                  <button
                    type="button"
                    onClick={fetchStudentInfo}
                    disabled={searching || nationalId.length !== 13}
                    className="bg-blue-600 text-white px-6 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2 transition-all whitespace-nowrap font-semibold"
                  >
                    {searching ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                        กำลังค้นหา...
                      </>
                    ) : (
                      <>
                        <Search size={18} />
                        ค้นหา
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs text-gray-800 mt-2 font-medium">* กรอกเลขบัตรประชาชนแล้วกดค้นหาเพื่อดึงข้อมูลอัตโนมัติ</p>
              </div>

              {/* Success Message */}
              {success && (
                <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded flex items-start gap-3">
                  <CheckCircle size={20} className="text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-green-800 text-sm font-medium">{success}</span>
                </div>
              )}

              {/* Form Fields - แสดงเมื่อพบข้อมูล */}
              {studentData && (
                <div className="space-y-6">
                  <div className="border-t-2 border-gray-200 pt-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <User size={22} className="text-blue-600" />
                      แก้ไขข้อมูลส่วนตัว
                    </h2>

                    {/* Row 1: เลขบัตร (read-only) */}
                    <div className="mb-4">
                      <label className="block text-gray-900 text-sm font-semibold mb-2">
                        เลขประจำตัวประชาชน
                      </label>
                      <input
                        type="text"
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed text-gray-900 font-medium"
                        value={nationalId}
                        disabled
                      />
                    </div>

                    {/* Row 2: Email */}
                    <div className="mb-4">
                      <label className="block text-gray-900 text-sm font-semibold mb-2 flex items-center gap-2">
                        <Mail size={16} className="text-blue-600" />
                        อีเมล *
                      </label>
                      <input
                        type="email"
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="example@email.com"
                        required
                      />
                    </div>

                    {/* Row 3: ชื่อ-นามสกุล */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-gray-900 text-sm font-semibold mb-2">
                          ชื่อ *
                        </label>
                        <input
                          type="text"
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          placeholder="ชื่อ"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-gray-900 text-sm font-semibold mb-2">
                          นามสกุล *
                        </label>
                        <input
                          type="text"
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          placeholder="นามสกุล"
                          required
                        />
                      </div>
                    </div>

                    {/* Row 4: วันเกิด */}
                    <div className="mb-4">
                      <label className="block text-gray-900 text-sm font-semibold mb-2">
                        วัน/เดือน/ปีเกิด *
                      </label>
                      <input
                        type="date"
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                        value={birthDate}
                        onChange={(e) => setBirthDate(e.target.value)}
                        required
                      />
                    </div>

                    {/* Row 5: จังหวัด */}
                    <div className="mb-4">
                      <label className="block text-gray-900 text-sm font-semibold mb-2">
                        จังหวัด
                      </label>
                      <input
                        type="text"
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                        value={province}
                        onChange={(e) => setProvince(e.target.value)}
                        placeholder="จังหวัด"
                      />
                    </div>

                    {/* Row 6: โรงเรียน */}
                    <div className="mb-4">
                      <label className="block text-gray-900 text-sm font-semibold mb-2 flex items-center gap-2">
                        <School size={16} className="text-blue-600" />
                        โรงเรียน
                      </label>
                      <input
                        type="text"
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                        value={school}
                        onChange={(e) => setSchool(e.target.value)}
                        placeholder="โรงเรียน"
                      />
                    </div>

                    {/* Row 7: คะแนน */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div>
                        <label className="block text-gray-900 text-sm font-semibold mb-2 flex items-center gap-2">
                          <Award size={16} className="text-blue-600" />
                          GPAX
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          max="4"
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                          value={gpax}
                          onChange={(e) => setGpax(e.target.value)}
                          placeholder="0.00"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-900 text-sm font-semibold mb-2">
                          คะแนนคณิตศาสตร์
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          max="100"
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                          value={mathScore}
                          onChange={(e) => setMathScore(e.target.value)}
                          placeholder="0.00"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-900 text-sm font-semibold mb-2">
                          คะแนนวิทยาศาสตร์
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          max="100"
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                          value={scienceScore}
                          onChange={(e) => setScienceScore(e.target.value)}
                          placeholder="0.00"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Password Section */}
                  <div className="border-t-2 border-gray-200 pt-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">ตั้งรหัสผ่าน</h2>
                    
                    {/* Password */}
                    <div className="mb-4">
                      <label className="block text-gray-900 text-sm font-semibold mb-2">
                        รหัสผ่าน (อย่างน้อย 6 ตัวอักษร) *
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-900"
                        >
                          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                      </div>
                    </div>

                    {/* Confirm Password */}
                    <div className="mb-4">
                      <label className="block text-gray-900 text-sm font-semibold mb-2">
                        ยืนยันรหัสผ่าน *
                      </label>
                      <div className="relative">
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="••••••••"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-900"
                        >
                          {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded flex items-start gap-3">
                  <AlertCircle size={20} className="text-red-600 flex-shrink-0 mt-0.5" />
                  <span className="text-red-800 text-sm font-medium">{error}</span>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading || !studentData}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-4 rounded-lg font-semibold text-lg hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all shadow-lg"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                    กำลังสมัคร...
                  </span>
                ) : (
                  'สมัครสมาชิก'
                )}
              </button>

              {/* Login Link */}
              <div className="text-center text-sm text-gray-800 font-medium">
                มีบัญชีอยู่แล้ว?{' '}
                <Link href="/login" className="text-blue-600 hover:text-blue-700 font-semibold">
                  เข้าสู่ระบบ
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}