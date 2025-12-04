'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState, ChangeEvent } from 'react';
import { AlertCircle, ArrowLeft, CheckCircle, FileText, Upload, File, X, Download } from 'lucide-react';
import { DocumentType } from '@prisma/client';

interface Document {
  id: string;
  documentType: DocumentType;
  filePath: string;
  uploadedAt: string;
}

interface DocumentUploadState {
  [key: string]: File | null;
}

const documentTypeTranslations: Record<DocumentType, string> = {
  EXAM_CONFIRMATION_1: 'เอกสารยืนยันสิทธิ์การเข้าสอบ',
  EXAM_CONFIRMATION_2: 'สัญญามอบตัว (สำหรับยืนยันสิทธิ์สอบ)',
  PAYMENT_SLIP: 'แบบยืนยันการชําระเงินค่าธรรมเนียม',
  ADMISSION_CONFIRMATION_1: 'หนังสือยืนยันสิทธิ์ (สำหรับเข้าศึกษา)',
  ADMISSION_CONFIRMATION_2: 'สัญญามอบตัว (สำหรับเข้าศึกษา)',
  ADMISSION_CONFIRMATION_3: 'ใบมอบตัว',
};

const documentTypeIcons: Record<DocumentType, string> = {
  EXAM_CONFIRMATION_1: '📋',
  EXAM_CONFIRMATION_2: '📝',
  PAYMENT_SLIP: '💳',
  ADMISSION_CONFIRMATION_1: '🎓',
  ADMISSION_CONFIRMATION_2: '📄',
  ADMISSION_CONFIRMATION_3: '📜',
};

const REQUIRED_DOCUMENTS: DocumentType[] = [
  DocumentType.EXAM_CONFIRMATION_1,
  DocumentType.PAYMENT_SLIP,
];

export default function StudentDocumentsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [documentUploads, setDocumentUploads] = useState<DocumentUploadState>({
    [DocumentType.EXAM_CONFIRMATION_1]: null,
    [DocumentType.PAYMENT_SLIP]: null,
  });

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated' && session?.user?.role !== 'STUDENT') {
      router.push('/admin/dashboard');
    }
  }, [status, router, session]);

  useEffect(() => {
    const fetchDocuments = async () => {
      if (session?.user?.id) {
        try {
          setLoading(true);
          const response = await fetch('/api/student/documents');
          const data = await response.json();
          if (response.ok) {
            setDocuments(data);
          } else {
            setError(data.message || 'Failed to fetch documents');
          }
        } catch (err) {
          console.error('Failed to fetch documents:', err);
          setError('An unexpected error occurred while fetching documents.');
        } finally {
          setLoading(false);
        }
      }
    };
    fetchDocuments();
  }, [session, uploadSuccess]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>, docType: DocumentType) => {
    if (e.target.files && e.target.files[0]) {
      setDocumentUploads(prev => ({ ...prev, [docType]: e.target.files![0] }));
    } else {
      setDocumentUploads(prev => ({ ...prev, [docType]: null }));
    }
  };

  const handleRemoveFile = (docType: DocumentType) => {
    setDocumentUploads(prev => ({ ...prev, [docType]: null }));
  };

  const handleDownloadTemplate = async (templateType: 'exam' | 'admission') => {
    try {
      setDownloading(true);
      setError('');
      
      const response = await fetch(`/api/student/download-template?type=${templateType}`);
      
      if (!response.ok) {
        throw new Error('Failed to download template');
      }

      // สร้าง blob จาก response
      const blob = await response.blob();
      
      // สร้าง URL สำหรับ download
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      // กำหนดชื่อไฟล์
      const fileName = templateType === 'exam' 
        ? 'แบบฟอร์มยืนยันสิทธิ์การสอบ.pdf'
        : 'แบบฟอร์มยืนยันสิทธิ์เข้าศึกษา.pdf';
      
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      
      // ทำความสะอาด
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download error:', error);
      setError('ไม่สามารถดาวน์โหลดไฟล์ได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setDownloading(false);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setUploadSuccess('');

    const allDocsUploaded = REQUIRED_DOCUMENTS.every(docType => documentUploads[docType]);
    if (!allDocsUploaded) {
      setError('กรุณาอัปโหลดเอกสารให้ครบทั้ง 2 ไฟล์');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    REQUIRED_DOCUMENTS.forEach(docType => {
      if (documentUploads[docType]) {
        formData.append(docType, documentUploads[docType]!);
      }
    });

    try {
      const response = await fetch('/api/student/documents', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setUploadSuccess(data.message);
        setDocumentUploads({
          [DocumentType.EXAM_CONFIRMATION_1]: null,
          [DocumentType.PAYMENT_SLIP]: null,
        });
      } else {
        setError(data.message || 'Document upload failed');
      }
    } catch (err) {
      console.error('Upload error:', err);
      setError('An unexpected error occurred during upload.');
    } finally {
      setUploading(false);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">กำลังโหลดข้อมูลเอกสาร...</p>
        </div>
      </div>
    );
  }

  if (error && !uploading && !uploadSuccess && !downloading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md text-center">
          <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-red-600 mb-2">เกิดข้อผิดพลาด</h2>
          <p className="text-gray-700 mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-3 rounded-xl transition-all transform hover:scale-105"
          >
            รีเฟรชหน้า
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 border-t-4 border-green-500">
            <div className="flex items-center gap-4 mb-2">
              <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-3 rounded-xl">
                <FileText size={32} className="text-white" />
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-gray-800">📄 จัดการเอกสาร</h1>
                <p className="text-gray-600">อัปโหลดและจัดการเอกสารสำหรับการสมัคร</p>
              </div>
            </div>
          </div>
        </div>

        {/* Download Templates Section */}
        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-gradient-to-br from-purple-500 to-pink-600 p-2 rounded-lg">
              <Download size={24} className="text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">📥 ดาวน์โหลดแบบฟอร์ม</h2>
              <p className="text-gray-600 text-sm">ดาวน์โหลดไฟล์ต้นฉบับเพื่อกรอกข้อมูลและอัปโหลดกลับ</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Exam Confirmation Template */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-100 p-6 rounded-xl border-2 border-blue-200 hover:shadow-xl transition-all group">
              <div className="flex items-start gap-3 mb-4">
                <span className="text-5xl">📋</span>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-800 mb-2">หนังสือยืนยันสิทธิ์การสอบ</h3>
                  <p className="text-sm text-gray-600 mb-3">แบบฟอร์มสำหรับยืนยันสิทธิ์เข้าสอบ ให้พิมพ์และกรอกข้อมูลให้ครบถ้วน</p>
                  <div className="flex items-center gap-2 text-xs text-blue-600">
                    <CheckCircle size={14} />
                    <span>รูปแบบ: PDF</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => handleDownloadTemplate('exam')}
                disabled={downloading}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-3 px-4 rounded-xl transition-all transform hover:scale-105 active:scale-95 shadow-lg flex items-center justify-center gap-2"
              >
                {downloading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    กำลังดาวน์โหลด...
                  </>
                ) : (
                  <>
                    <Download size={20} />
                    ดาวน์โหลดแบบฟอร์ม
                  </>
                )}
              </button>
            </div>

            {/* Admission Confirmation Template */}
            <div className="bg-gradient-to-br from-purple-50 to-pink-100 p-6 rounded-xl border-2 border-purple-200 hover:shadow-xl transition-all group">
              <div className="flex items-start gap-3 mb-4">
                <span className="text-5xl">🎓</span>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-800 mb-2">หนังสือยืนยันสิทธิ์เข้าศึกษา</h3>
                  <p className="text-sm text-gray-600 mb-3">แบบฟอร์มสำหรับยืนยันเข้าศึกษา สำหรับผู้ที่ผ่านการคัดเลือก</p>
                  <div className="flex items-center gap-2 text-xs text-purple-600">
                    <CheckCircle size={14} />
                    <span>รูปแบบ: PDF</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => handleDownloadTemplate('admission')}
                disabled={downloading}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-3 px-4 rounded-xl transition-all transform hover:scale-105 active:scale-95 shadow-lg flex items-center justify-center gap-2"
              >
                {downloading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    กำลังดาวน์โหลด...
                  </>
                ) : (
                  <>
                    <Download size={20} />
                    ดาวน์โหลดแบบฟอร์ม
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Instructions */}
          <div className="mt-6 bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg">
            <div className="flex items-start gap-3">
              <AlertCircle size={20} className="text-yellow-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-yellow-800 mb-1">📌 คำแนะนำ</p>
                <ul className="text-sm text-yellow-700 space-y-1 list-disc list-inside">
                  <li>ดาวน์โหลดแบบฟอร์มและพิมพ์ออกมา</li>
                  <li>กรอกข้อมูลให้ครบถ้วนและลงลายมือชื่อ</li>
                  <li>สแกนหรือถ่ายรูปเอกสารที่กรอกแล้ว</li>
                  <li>อัปโหลดไฟล์ด้านล่างนี้</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Upload Form Section */}
        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-gradient-to-br from-orange-500 to-red-500 p-2 rounded-lg">
              <Upload size={24} className="text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">📤 อัปโหลดเอกสารสำหรับยืนยันสิทธิ์สอบ</h2>
              <p className="text-gray-600 text-sm">กรุณาอัปโหลดเอกสารให้ครบถ้วนเพื่อยืนยันสิทธิ์</p>
            </div>
          </div>

          <form onSubmit={handleUpload} className="space-y-6">
            {REQUIRED_DOCUMENTS.map((docType, index) => (
              <div key={docType} className="bg-gradient-to-br from-gray-50 to-gray-100 p-6 rounded-xl border-2 border-gray-200">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-3xl">{documentTypeIcons[docType]}</span>
                  <div>
                    <label htmlFor={docType} className="block text-gray-800 text-lg font-bold">
                      {documentTypeTranslations[docType]}
                    </label>
                    <p className="text-sm text-gray-600">ไฟล์ที่ {index + 1} จาก {REQUIRED_DOCUMENTS.length} <span className="text-red-500 font-semibold">*จำเป็น</span></p>
                  </div>
                </div>

                {!documentUploads[docType] ? (
                  <div className="mt-2">
                    <label 
                      htmlFor={docType}
                      className="flex flex-col items-center justify-center px-6 py-8 border-3 border-dashed border-blue-300 rounded-xl cursor-pointer bg-blue-50 hover:bg-blue-100 transition-all group"
                    >
                      <Upload className="h-12 w-12 text-blue-500 mb-3 group-hover:scale-110 transition-transform" />
                      <span className="text-blue-600 font-semibold text-lg mb-1">คลิกเพื่ออัปโหลดไฟล์</span>
                      <span className="text-gray-600 text-sm">หรือลากไฟล์มาวางที่นี่</span>
                      <span className="text-gray-500 text-xs mt-2">รองรับ PDF, JPG, PNG (ไม่เกิน 5MB)</span>
                      <input 
                        id={docType} 
                        name={docType} 
                        type="file" 
                        className="hidden" 
                        onChange={(e) => handleFileChange(e, docType)} 
                        accept=".pdf,.jpg,.jpeg,.png" 
                      />
                    </label>
                  </div>
                ) : (
                  <div className="mt-2 bg-green-50 border-2 border-green-300 rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <CheckCircle size={24} className="text-green-600" />
                        <div>
                          <p className="text-green-800 font-bold">ไฟล์พร้อมอัปโหลด</p>
                          <p className="text-sm text-green-700">{documentUploads[docType]?.name}</p>
                          <p className="text-xs text-green-600">
                            ขนาด: {((documentUploads[docType]?.size || 0) / 1024).toFixed(2)} KB
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveFile(docType)}
                        className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg transition-colors"
                        title="ลบไฟล์"
                      >
                        <X size={20} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-xl flex items-start gap-3 shadow-lg">
                <AlertCircle size={24} className="text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-red-700 font-medium text-lg">{error}</p>
              </div>
            )}

            {uploadSuccess && (
              <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-xl flex items-start gap-3 shadow-lg">
                <CheckCircle size={24} className="text-green-600 flex-shrink-0 mt-0.5" />
                <p className="text-green-700 font-medium text-lg">{uploadSuccess}</p>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-4 px-6 rounded-xl transition-all transform hover:scale-105 active:scale-95 shadow-lg flex items-center justify-center gap-2 text-lg"
              disabled={uploading}
            >
              {uploading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  กำลังอัปโหลด...
                </>
              ) : (
                <>
                  <Upload size={20} />
                  อัปโหลดเอกสารทั้งหมด
                </>
              )}
            </button>
          </form>
        </div>

        {/* Uploaded Documents Section */}
        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-2 rounded-lg">
              <File size={24} className="text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800">📂 เอกสารที่อัปโหลดแล้ว</h2>
          </div>

          {documents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {documents.map((doc) => (
                <div 
                  key={doc.id} 
                  className="bg-gradient-to-br from-blue-50 to-indigo-50 p-5 rounded-xl border-2 border-blue-200 hover:shadow-lg transition-all group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{documentTypeIcons[doc.documentType]}</span>
                      <div>
                        <p className="font-bold text-gray-800 text-lg">
                          {documentTypeTranslations[doc.documentType]}
                        </p>
                        <p className="text-sm text-gray-600">
                          อัปโหลดเมื่อ: {new Date(doc.uploadedAt).toLocaleDateString('th-TH', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                  </div>
                  <a 
                    href={doc.filePath.replace(/^public/, '')} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-all transform group-hover:scale-105"
                  >
                    <FileText size={16} />
                    ดูเอกสาร
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
              <File size={48} className="text-gray-400 mx-auto mb-3" />
              <p className="text-gray-500 text-lg font-semibold">ยังไม่มีเอกสารที่อัปโหลด</p>
              <p className="text-gray-400 text-sm">อัปโหลดเอกสารด้านบนเพื่อเริ่มต้น</p>
            </div>
          )}
        </div>

        {/* Back Button */}
        <div className="flex justify-center">
          <button
            onClick={() => router.push('/student/dashboard')}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white font-bold py-3 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 active:scale-95"
          >
            <ArrowLeft size={20} />
            กลับไปที่แดชบอร์ด
          </button>
        </div>
      </div>
    </div>
  );
}