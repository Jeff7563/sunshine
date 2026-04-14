import { NextRequest, NextResponse } from 'next/server';
import { BACKEND_URL } from '@/lib/config/api';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // แปลง field names ให้ตรงกับ backend
    const backendPayload = {
      AccUser: body.username || body.AccUser,
      AccPass: body.password || body.AccPass,
      rememberMe: Boolean(body.rememberMe),
    };

    const response = await fetch(`${BACKEND_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(backendPayload),
    });

    const data = await response.json();

    // ถ้า backend ส่ง error field แสดงว่าล้มเหลว
    if (data.error) {
      return NextResponse.json(
        { success: false, message: data.error },
        { status: response.status }
      );
    }

    // ถ้า backend ส่ง token แสดงว่าสำเร็จ
    if (data.token) {
      return NextResponse.json(
        { 
          success: true, 
          token: data.token,
          user: data.account, // ส่งข้อมูล account ทั้งหมดจาก backend
        },
        { status: 200 }
      );
    }

    // กรณีอื่นๆ
    return NextResponse.json(
      { success: false, message: 'เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ' },
      { status: response.status || 500 }
    );
  } catch (error) {
    console.error('Login proxy error:', error);
    return NextResponse.json(
      { success: false, message: 'เกิดข้อผิดพลาดในการเชื่อมต่อกับเซิร์ฟเวอร์' },
      { status: 500 }
    );
  }
}
