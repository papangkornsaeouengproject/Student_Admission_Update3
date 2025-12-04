'use client';

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation"; // ⭐ เพิ่ม

// Mock session for demo
const mockSession = {
  user: {
    email: "student@tsu.ac.th",
    role: "STUDENT"
  }
};

export default function Header() {
  const session = mockSession; // Replace with useSession() in real app
  const isAdmin = session?.user?.role === "ADMIN";
  const isStudent = session?.user?.role === "STUDENT";
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const router = useRouter(); // ⭐ ใช้ Router เพื่อ redirect

  const handleLogout = async () => {
    // ถ้าใช้ NextAuth:
    // await signOut({ callbackUrl: "/login" });

    // หากไม่มีระบบ auth ใช้ redirect ตรง ๆ
    router.push("/login");
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <header 
      className="bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 shadow-lg relative z-50"
    >
      {/* Animated background particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-72 h-72 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-0 right-1/4 w-72 h-72 bg-indigo-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-0 left-1/2 w-72 h-72 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="container mx-auto px-4 relative">
        <div className="flex items-center justify-between h-20">

          {/* Logo & Title */}
          <div className="flex items-center space-x-4 group">
            <a href={isAdmin ? "/admin/dashboard" : "/student/dashboard"}>
              <div className="flex items-center space-x-3 cursor-pointer">
                {/* Animated Logo */}
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-yellow-300 to-yellow-400 rounded-full blur-md opacity-75 group-hover:opacity-100 transition-opacity duration-300 animate-pulse"></div>
                  <div className="relative w-14 h-14 bg-gradient-to-br from-white to-blue-50 rounded-full flex items-center justify-center shadow-lg transform group-hover:scale-110 group-hover:rotate-12 transition-all duration-300">
                    <span className="text-transparent bg-clip-text bg-gradient-to-br from-blue-600 to-indigo-600 font-black text-2xl">TSU</span>
                  </div>
                </div>
                
                <div className="text-white">
                  <h1 className="text-xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-blue-50 to-white group-hover:from-yellow-200 group-hover:via-white group-hover:to-yellow-200 transition-all duration-500">
                    ระบบรับสมัครนักเรียน
                  </h1>
                  <div className="flex items-center space-x-2">
                    <p className="text-sm text-blue-100 font-medium">มหาวิทยาลัยทักษิณ</p>
                    <span className="px-2 py-0.5 bg-yellow-400 text-blue-900 text-xs font-bold rounded-full animate-pulse">NEW</span>
                  </div>
                </div>
              </div>
            </a>
          </div>

          {/* User Section */}
          {session ? (
            <div className="relative" ref={dropdownRef}>
              <button 
                onClick={() => setDropdownOpen(!dropdownOpen)} 
                className="flex items-center space-x-3 focus:outline-none group bg-white/10 backdrop-blur-sm rounded-2xl px-4 py-2 hover:bg-white/20 transition-all duration-300 border border-white/20"
              >
                <div className="text-right hidden md:block">
                  <p className="text-sm font-bold text-white">{session.user?.email}</p>
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <p className="text-xs text-blue-100 font-medium">
                      {isAdmin ? "ผู้ดูแลระบบ" : "นักเรียน"}
                    </p>
                  </div>
                </div>
                
                {/* Avatar */}
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-indigo-400 rounded-full blur-md opacity-75 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <div className="relative w-12 h-12 bg-gradient-to-br from-blue-400 via-indigo-400 to-purple-500 rounded-full flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-all duration-300 border-2 border-white/50">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                </div>

                <svg 
                  className={`w-4 h-4 text-white transition-transform duration-300 ${dropdownOpen ? 'rotate-180' : ''}`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {/* Dropdown */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-3 w-64 bg-white rounded-2xl shadow-2xl py-2 z-50 text-gray-800 border border-gray-100 animate-slideDown">
                  <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
                    <p className="text-sm font-bold text-gray-800">{session.user?.email}</p>
                    <p className="text-xs text-gray-600 mt-1">
                      {isAdmin ? "🛡️ ผู้ดูแลระบบ" : "🎓 นักเรียน"}
                    </p>
                  </div>

                  {isStudent && (
                    <>
                      <a href="/student/profile" className="block">
                        <div className="px-4 py-3 text-sm hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-200 cursor-pointer group flex items-center space-x-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                          </div>
                          <span className="font-medium text-gray-700 group-hover:text-blue-600">จัดการข้อมูลส่วนตัว</span>
                        </div>
                      </a>

                      <a href="/student/dashboard" className="block">
                        <div className="px-4 py-3 text-sm hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-200 cursor-pointer group flex items-center space-x-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                          </div>
                          <span className="font-medium text-gray-700 group-hover:text-green-600">แดชบอร์ด</span>
                        </div>
                      </a>
                    </>
                  )}

                  <div className="border-t border-gray-100 mt-1"></div>

                  {/* LOGOUT BUTTON */}
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-4 py-3 text-sm hover:bg-gradient-to-r hover:from-red-50 hover:to-pink-50 transition-all duration-200 cursor-pointer group flex items-center space-x-3"
                  >
                    <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-pink-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                    </div>
                    <span className="font-bold text-red-600 group-hover:text-red-700">ออกจากระบบ</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center space-x-3">
              <a href="/login">
                <button className="relative px-6 py-2.5 text-sm font-bold text-white hover:text-yellow-300 transition-all duration-300 group overflow-hidden rounded-xl">
                  <span className="relative z-10">เข้าสู่ระบบ</span>
                  <div className="absolute inset-0 bg-white/10 rounded-xl transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
                </button>
              </a>
              
              <a href="/signup">
                <button className="relative px-6 py-2.5 bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-400 text-blue-900 text-sm font-black rounded-xl hover:from-yellow-300 hover:via-yellow-200 hover:to-yellow-300 transition-all duration-300 shadow-lg hover:shadow-2xl hover:shadow-yellow-500/50 transform hover:scale-105 hover:-translate-y-0.5 group overflow-hidden">
                  <span className="relative z-10 flex items-center space-x-2">
                    <span>สมัครเข้าใช้งาน</span>
                    <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-white/30 to-transparent rounded-xl transform -skew-x-12 translate-x-full group-hover:translate-x-0 transition-transform duration-500"></div>
                </button>
              </a>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        
        .animate-blob {
          animation: blob 7s infinite;
        }
        
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        
        .animation-delay-4000 {
          animation-delay: 4s;
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-slideDown {
          animation: slideDown 0.3s ease-out;
        }
      `}</style>
    </header>
  );
}
