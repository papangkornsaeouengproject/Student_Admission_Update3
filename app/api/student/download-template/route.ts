import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import path from 'path';
import fs from 'fs';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'STUDENT') {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const templateType = searchParams.get('type');

    let filePath: string;
    let fileName: string;

    if (templateType === 'exam') {
      filePath = path.join(process.cwd(), 'public', 'templates', 'หนังสือยืนยันสิทธิ์สอบรอบที่2.pdf');
      fileName = 'หนังสือยืนยันสิทธิ์สอบรอบที่2.pdf';
    } else if (templateType === 'admission') {
      filePath = path.join(process.cwd(), 'public', 'templates', 'แบบยืนยันการชำระเงิน.pdf');
      fileName = 'แบบยืนยันการชำระเงิน.pdf';
    } else {
      return NextResponse.json(
        { message: 'Invalid template type' },
        { status: 400 }
      );
    }

    if (!fs.existsSync(filePath)) {
      return NextResponse.json(
        { message: 'Template file not found' },
        { status: 404 }
      );
    }

    const fileBuffer = fs.readFileSync(filePath);

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${encodeURIComponent(fileName)}"`,
        'Content-Length': fileBuffer.length.toString(),
      },
    });
  } catch (error) {
    console.error('Download template error:', error);
    return NextResponse.json(
      { message: 'Failed to download template' },
      { status: 500 }
    );
  }
}