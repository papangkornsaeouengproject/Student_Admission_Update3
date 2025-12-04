import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { utils, write } from 'xlsx';
import { ApplicationStatus, DocumentType, UserRole } from '@prisma/client';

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

const documentTypeTranslations: Record<DocumentType, string> = {
  EXAM_CONFIRMATION_1: 'เอกสารยืนยันสิทธิ์การเข้าสอบ',
  EXAM_CONFIRMATION_2: 'สัญญามอบตัว (สำหรับยืนยันสิทธิ์สอบ)',
  PAYMENT_SLIP: 'แบบยืนยันการชำระเงินค่าธรรมเนียม',
  ADMISSION_CONFIRMATION_1: 'หนังสือยืนยันสิทธิ์ (สำหรับเข้าศึกษา)',
  ADMISSION_CONFIRMATION_2: 'สัญญามอบตัว (สำหรับเข้าศึกษา)',
  ADMISSION_CONFIRMATION_3: 'ใบมอบตัว',
};

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const applications = await prisma.application.findMany({
      include: {
        user: {
          select: {
            nationalId: true,
            email: true,
            role: true,
            studentProfile: true,
          },
        },
        examDetails: true,
        admissionResult: true,
        documents: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // จัดเตรียมข้อมูลสำหรับ export
    const dataForExport = applications.map((app, index) => ({
      'ลำดับ': index + 1,
      'รหัสใบสมัคร': app.id,
      'เลขบัตรประชาชน': app.user.nationalId,
      'ชื่อ': app.user.studentProfile?.firstName || '-',
      'นามสกุล': app.user.studentProfile?.lastName || '-',
      'อีเมล': app.user.email,
      'คะแนนคณิตศาสตร์': app.user.studentProfile?.mathScore || '-',
      'สถานะใบสมัคร': statusTranslations[app.status] || app.status,
      'มีสิทธิ์สอบ': app.examDetails?.examEligible ? 'ใช่' : 'ไม่',
      'ห้องสอบ': app.examDetails?.roomNumber || '-',
      'ที่นั่งสอบ': app.examDetails?.seatNumber || '-',
      'ผลการคัดเลือก': app.admissionResult?.isAdmitted === true 
        ? 'ตัวจริง' 
        : app.admissionResult?.isAdmitted === false 
        ? 'ตัวสำรอง' 
        : 'ยังไม่ประกาศ',
      'สถานะยืนยันสิทธิ์': app.admissionResult?.isConfirmed === true 
        ? 'ยืนยันแล้ว' 
        : app.admissionResult?.isConfirmed === false 
        ? 'สละสิทธิ์' 
        : 'รอดำเนินการ',
      'วันที่ยืนยันสิทธิ์': app.admissionResult?.confirmationDate 
        ? (() => {
            const date = new Date(app.admissionResult.confirmationDate);
            return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear() + 543} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
          })()
        : '-',
      'จำนวนเอกสาร': app.documents.length,
      'วันที่สมัคร': (() => {
        const date = new Date(app.createdAt);
        return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear() + 543}`;
      })(),
      'อัปเดตล่าสุด': (() => {
        const date = new Date(app.updatedAt);
        return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear() + 543}`;
      })(),
    }));

    // สร้าง worksheet
    const ws = utils.json_to_sheet(dataForExport);

    // ปรับความกว้างของคอลัมน์
    const columnWidths = [
      { wch: 8 },  // ลำดับ
      { wch: 25 }, // รหัสใบสมัคร
      { wch: 15 }, // เลขบัตรประชาชน
      { wch: 15 }, // ชื่อ
      { wch: 15 }, // นามสกุล
      { wch: 30 }, // อีเมล
      { wch: 12 }, // คะแนนคณิตศาสตร์
      { wch: 20 }, // สถานะใบสมัคร
      { wch: 12 }, // มีสิทธิ์สอบ
      { wch: 10 }, // ห้องสอบ
      { wch: 10 }, // ที่นั่งสอบ
      { wch: 15 }, // ผลการคัดเลือก
      { wch: 18 }, // สถานะยืนยันสิทธิ์
      { wch: 20 }, // วันที่ยืนยันสิทธิ์
      { wch: 12 }, // จำนวนเอกสาร
      { wch: 15 }, // วันที่สมัคร
      { wch: 15 }, // อัปเดตล่าสุด
    ];
    ws['!cols'] = columnWidths;

    // สร้าง workbook
    const wb = utils.book_new();
    utils.book_append_sheet(wb, ws, "StudentAdmissions");

    // สร้างไฟล์ Excel
    const excelBuffer = write(wb, { bookType: 'xlsx', type: 'buffer' });

    // ตั้งค่า headers
    const headers = new Headers();
    headers.set('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    
    // สร้างชื่อไฟล์ที่มีวันที่ (ใช้รูปแบบง่าย)
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    headers.set('Content-Disposition', `attachment; filename="student_admissions_${dateStr}.xlsx"`);

    return new NextResponse(excelBuffer, { headers });

  } catch (error) {
    console.error('Export data error:', error);
    return NextResponse.json({ message: 'เกิดข้อผิดพลาดในการ export ข้อมูล' }, { status: 500 });
  }
}