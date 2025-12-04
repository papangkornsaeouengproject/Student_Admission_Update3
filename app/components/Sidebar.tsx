'use client';

import { useState } from 'react';

// Mock session for demo
const mockSession = {
  user: {
    email: "student@tsu.ac.th",
    role: "STUDENT" // Change to "ADMIN" to see admin menu
  }
};

const NavLink = ({ 
  href, 
  children, 
  icon, 
  badge 
}: { 
  href: string; 
  children: React.ReactNode;
  icon: React.ReactNode;
  badge?: string;
}) => {
  // For demo, simulate active state based on href
  const [isHovered, setIsHovered] = useState(false);
  const isActive = href === '/student/dashboard'; // Mock active state

  return (
    <a href={href}>
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`relative flex items-center space-x-3 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all duration-300 cursor-pointer group overflow-hidden ${
          isActive
            ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30'
            : 'text-gray-700 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:text-blue-700'
        }`}
      >
        {/* Background glow effect */}
        {isActive && (
          <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-indigo-500 blur-xl opacity-30 -z-10"></div>
        )}
        
        {/* Animated background on hover */}
        {!isActive && (
          <div className={`absolute inset-0 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl transform origin-left transition-transform duration-300 ${
            isHovered ? 'scale-x-100' : 'scale-x-0'
          }`}></div>
        )}

        {/* Icon */}
        <div className={`relative z-10 w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-300 ${
          isActive 
            ? 'bg-white/20 backdrop-blur-sm shadow-lg' 
            : isHovered 
            ? 'bg-white/90 scale-110' 
            : 'bg-gradient-to-br from-blue-100 to-indigo-100'
        }`}>
          <div className={`transition-colors duration-300 ${
            isActive 
              ? 'text-white' 
              : isHovered 
              ? 'text-blue-600' 
              : 'text-blue-600'
          }`}>
            {icon}
          </div>
        </div>

        {/* Text */}
        <span className={`relative z-10 flex-1 transition-colors duration-300 ${
          isActive ? 'text-white' : isHovered ? 'text-white' : 'text-gray-700'
        }`}>
          {children}
        </span>

        {/* Badge */}
        {badge && (
          <span className={`relative z-10 px-2.5 py-1 rounded-full text-xs font-bold transition-all duration-300 ${
            isActive 
              ? 'bg-white/20 text-white' 
              : isHovered
              ? 'bg-white/90 text-blue-600'
              : 'bg-blue-500 text-white'
          }`}>
            {badge}
          </span>
        )}

        {/* Arrow indicator for active */}
        {isActive && (
          <div className="relative z-10">
            <svg className="w-5 h-5 text-white animate-bounce-x" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        )}
      </div>
    </a>
  );
};

export default function Sidebar() {
  const session = mockSession; // Replace with useSession() in real app
  const isAdmin = session?.user?.role === 'ADMIN';
  const isStudent = session?.user?.role === 'STUDENT';

  if (!session) {
    return null;
  }

  return (
    <aside className="w-72 bg-gradient-to-b from-white via-blue-50/30 to-indigo-50/50 border-r border-gray-200 p-6 flex flex-col min-h-screen relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-200/20 to-indigo-200/20 rounded-full blur-3xl -mr-32 -mt-32"></div>
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-indigo-200/20 to-purple-200/20 rounded-full blur-3xl -ml-32 -mb-32"></div>

      {/* Header Section - Simplified */}
      <div className="relative z-10 mb-8">
        <div className="mb-3">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1">เมนูหลัก</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="relative z-10 flex-grow space-y-2">
        {isStudent && (
          <>
            <NavLink 
              href="/student/dashboard"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
              }
            >
              แดชบอร์ด
            </NavLink>

            <NavLink 
              href="/student/documents"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              }
              badge=""
            >
              จัดการเอกสาร
            </NavLink>

            <NavLink 
              href="/student/exam"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
              }
            >
              รายละเอียดการสอบ
            </NavLink>

            <NavLink 
              href="/student/admission"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              }
              badge=""
            >
              สถานะการรับเข้าศึกษา
            </NavLink>

            <NavLink 
              href="/student/status"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              }
            >
              ติดตามสถานะการสมัคร
            </NavLink>
          </>
        )}

        {isAdmin && (
          <>
            <NavLink 
              href="/admin/dashboard"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              }
            >
              แดชบอร์ดผู้ดูแลระบบ
            </NavLink>

            <NavLink 
              href="/admin/exam-management"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 6h6m-6 4h6" />
                </svg>
              }
              badge="12"
            >
              จัดการข้อมูลการสอบ
            </NavLink>

            <NavLink 
              href="/admin/admission-management"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              }
            >
              จัดการผลการรับเข้าศึกษา
            </NavLink>

            <NavLink 
              href="/admin/document-review"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
              badge="5"
            >
              ตรวจสอบเอกสาร
            </NavLink>

            <NavLink 
              href="/admin/confirm-admission"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              }
            >
              ยืนยันการมอบตัว
            </NavLink>
          </>
        )}
      </nav>

      <style jsx>{`
        @keyframes bounce-x {
          0%, 100% { transform: translateX(0); }
          50% { transform: translateX(5px); }
        }
        
        .animate-bounce-x {
          animation: bounce-x 1s infinite;
        }
      `}</style>
    </aside>
  );
}