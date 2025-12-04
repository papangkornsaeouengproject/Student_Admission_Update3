'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ApplicationStatus } from '@prisma/client';

interface Application {
  id: string;
  status: ApplicationStatus;
}

interface StudentProfile {
  firstName: string | null;
  lastName: string | null;
}

const statusTranslations: Record<ApplicationStatus, string> = {
  PENDING_REVIEW: 'รอตรวจสอบ',
  DOCUMENTS_SUBMITTED: 'ยื่นเอกสารแล้ว',
  ELIGIBLE_FOR_EXAM: 'มีสิทธิ์สอบ',
  ADMISSION_ANNOUNCED: 'ประกาศผลแล้ว',
  CONFIRMED_ADMISSION: 'ยืนยันสิทธิ์แล้ว',
  REJECTED_ADMISSION: 'สละสิทธิ์',
  NOT_PROCESSED: 'ไม่ดำเนินการ',
  WAITING_FOR_CALL: 'รอเรียก (ตัวสำรอง)',
  ADMISSION_COMPLETED: 'การสมัครเสร็จสมบูรณ์',
};

const statusColors: Record<ApplicationStatus, string> = {
  PENDING_REVIEW: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  DOCUMENTS_SUBMITTED: 'bg-blue-100 text-blue-800 border-blue-300',
  ELIGIBLE_FOR_EXAM: 'bg-purple-100 text-purple-800 border-purple-300',
  ADMISSION_ANNOUNCED: 'bg-indigo-100 text-indigo-800 border-indigo-300',
  CONFIRMED_ADMISSION: 'bg-green-100 text-green-800 border-green-300',
  REJECTED_ADMISSION: 'bg-red-100 text-red-800 border-red-300',
  NOT_PROCESSED: 'bg-gray-100 text-gray-800 border-gray-300',
  WAITING_FOR_CALL: 'bg-orange-100 text-orange-800 border-orange-300',
  ADMISSION_COMPLETED: 'bg-emerald-100 text-emerald-800 border-emerald-300',
};

export default function StudentDashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [application, setApplication] = useState<Application | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated' && session?.user?.role !== 'STUDENT') {
      router.push('/admin/dashboard');
    }

    if (status === 'authenticated') {
      const fetchData = async () => {
        try {
          setLoadingData(true);
          const appRes = await fetch('/api/student/status-tracking');
          if (appRes.ok) {
            const appData = await appRes.json();
            setApplication(appData);
          }

          const profileRes = await fetch('/api/student/profile');
          if (profileRes.ok) {
            const profileData = await profileRes.json();
            setProfile(profileData);
          }
        } catch (err) {
          console.error("Failed to fetch dashboard data", err);
          setError('ไม่สามารถโหลดข้อมูลแดชบอร์ดได้');
        } finally {
          setLoadingData(false);
        }
      };
      fetchData();
    }
  }, [status, router, session]);

  if (status === 'loading' || loadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  const menuItems = [
    {
      title: 'ข้อมูลส่วนตัว',
      description: 'จัดการและแก้ไขข้อมูลของคุณ',
      icon: '👤',
      color: 'from-blue-500 to-blue-600',
      hoverColor: 'hover:from-blue-600 hover:to-blue-700',
      path: '/student/profile'
    },
    {
      title: 'เอกสารประกอบ',
      description: 'อัปโหลดและจัดการเอกสาร',
      icon: '📄',
      color: 'from-green-500 to-green-600',
      hoverColor: 'hover:from-green-600 hover:to-green-700',
      path: '/student/documents'
    },
    {
      title: 'รายละเอียดการสอบ',
      description: 'ดูข้อมูลวัน เวลา และสถานที่สอบ',
      icon: '📝',
      color: 'from-purple-500 to-purple-600',
      hoverColor: 'hover:from-purple-600 hover:to-purple-700',
      path: '/student/exam'
    },
    {
      title: 'สถานะการรับเข้า',
      description: 'ตรวจสอบผลการรับเข้าศึกษา',
      icon: '🎓',
      color: 'from-pink-500 to-pink-600',
      hoverColor: 'hover:from-pink-600 hover:to-pink-700',
      path: '/student/admission'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-2 text-center">
            🎓 แดชบอร์ดนักเรียน
          </h1>
          <p className="text-gray-600 text-center">จัดการข้อมูลการสมัครของคุณได้ที่นี่</p>
        </div>

        {/* Welcome Card */}
        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 mb-8 border-t-4 border-blue-500">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">
                สวัสดี, {profile ? `${profile.firstName} ${profile.lastName}` : session?.user?.email}! 👋
              </h2>
              <p className="text-gray-600">ยินดีต้อนรับสู่ระบบรับสมัครนักเรียน</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500 mb-1">สถานะล่าสุด</p>
              {application ? (
                <div className={`inline-block px-4 py-2 rounded-full border-2 font-semibold ${statusColors[application.status]}`}>
                  {statusTranslations[application.status] || application.status}
                </div>
              ) : (
                <div className="bg-gray-100 text-gray-600 px-4 py-2 rounded-full border-2 border-gray-300 font-semibold">
                  ยังไม่มีใบสมัคร
                </div>
              )}
            </div>
          </div>
          {error && (
            <div className="mt-4 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded">
              {error}
            </div>
          )}
        </div>

        {/* Menu Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 mb-8">
          {menuItems.map((item, index) => (
            <div
              key={index}
              onClick={() => router.push(item.path)}
              className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:-translate-y-2 overflow-hidden group"
            >
              <div className={`bg-gradient-to-r ${item.color} ${item.hoverColor} p-6 transition-all duration-300`}>
                <div className="text-5xl mb-3 transform group-hover:scale-110 transition-transform duration-300">
                  {item.icon}
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">{item.title}</h3>
                <p className="text-white/90 text-sm">{item.description}</p>
              </div>
              <div className="p-4 bg-gray-50 group-hover:bg-gray-100 transition-colors duration-300">
                <span className="text-sm font-semibold text-gray-600 group-hover:text-gray-800 flex items-center">
                  เข้าสู่หน้า
                  <svg className="w-4 h-4 ml-2 transform group-hover:translate-x-2 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Status Tracking Card (Special) */}
        <div
          onClick={() => router.push('/student/status')}
          className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:-translate-y-2 p-8 text-white group"
        >
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="text-6xl transform group-hover:scale-110 transition-transform duration-300">
                📊
              </div>
              <div>
                <h3 className="text-3xl font-bold mb-2">ติดตามสถานะการสมัคร</h3>
                <p className="text-white/90">ดูความคืบหน้าการสมัครของคุณแบบละเอียด</p>
              </div>
            </div>
            <div className="bg-white/20 rounded-full p-4 group-hover:bg-white/30 transition-colors duration-300">
              <svg className="w-8 h-8 transform group-hover:translate-x-2 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-8 text-center text-gray-600 text-sm">
          <p>หากมีข้อสงสัย กรุณาติดต่อเจ้าหน้าที่ หรือดูคู่มือการใช้งาน</p>
        </div>
      </div>
    </div>
  );
}