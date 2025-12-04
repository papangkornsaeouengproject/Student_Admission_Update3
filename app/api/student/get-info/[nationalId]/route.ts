import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import * as XLSX from 'xlsx';

export async function GET(
  req: Request,
  context: { params: Promise<{ nationalId: string }> }
) {
  try {
    const { nationalId } = await context.params;

    console.log('🔍 API Called - National ID:', nationalId);

    // ตรวจสอบ format
    if (!nationalId || !/^\d{13}$/.test(nationalId)) {
      return NextResponse.json(
        { message: 'รูปแบบเลขบัตรประชาชนไม่ถูกต้อง ต้องเป็น 13 หลัก' },
        { status: 400 }
      );
    }

    // หา path ของไฟล์
    const filePath = path.join(process.cwd(), 'public', 'data', 'users2.xlsx');
    
    console.log('📄 File path:', filePath);
    console.log('📁 File exists?', fs.existsSync(filePath));

    if (!fs.existsSync(filePath)) {
      return NextResponse.json(
        { message: 'ไม่พบไฟล์ข้อมูลนักเรียน' },
        { status: 500 }
      );
    }

    // อ่านไฟล์เป็น Buffer ก่อน (แก้ปัญหา file lock)
    console.log('📖 Reading file as buffer...');
    const fileBuffer = fs.readFileSync(filePath);
    
    // แปลง Buffer เป็น workbook
    const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data: any[] = XLSX.utils.sheet_to_json(worksheet);

    console.log('✅ Excel loaded successfully');
    console.log('📊 Total records:', data.length);

    if (data.length > 0) {
      console.log('🔑 Column names:', Object.keys(data[0]));
    }

    // ค้นหานักเรียน
    const student = data.find((item: any) => {
      const possibleIds = [
        String(item.nationalId || ''),
        String(item.NationalId || ''),
        String(item['National ID'] || ''),
      ];
      return possibleIds.some(id => id === nationalId);
    });

    if (!student) {
      console.log('❌ Student not found for ID:', nationalId);
      return NextResponse.json(
        { message: 'ไม่พบข้อมูลนักเรียนในระบบ กรุณาตรวจสอบเลขบัตรประชาชน' },
        { status: 404 }
      );
    }

    console.log('✅ Student found!');

    // Normalize ข้อมูล
    const normalizedData = {
      nationalId: student.nationalId || student.NationalId || nationalId,
      firstName: student.firstName || student.FirstName || '',
      lastName: student.lastName || student.LastName || '',
      email: student.email || student.Email || '',
      birthDate: student.birthDate || student.BirthDate || '',
      province: student.province || student.Province || '',
      school: student.school || student.School || '',
      GPAX: Number(student.GPAX || student.gpax || 0),
    };

    console.log('📤 Returning data');
    return NextResponse.json(normalizedData);

  } catch (error) {
    console.error('💥 ERROR:', error);
    
    return NextResponse.json(
      {
        message: 'เกิดข้อผิดพลาดในการดึงข้อมูล',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}