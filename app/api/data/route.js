import { NextResponse } from 'next/server';
import { getStudents, addOrUpdateStudents, deleteStudent, deleteAllStudents } from '../../../lib/db';

export async function GET() {
  try {
    const students = getStudents();
    return NextResponse.json({ success: true, count: students.length, data: students });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to fetch data' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    
    // Support either a single student or an array of students from CSV
    const newStudents = Array.isArray(body) ? body : [body];
    
    const updatedDatabase = addOrUpdateStudents(newStudents);
    return NextResponse.json({ success: true, count: updatedDatabase.length, data: updatedDatabase }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to save data' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const all = searchParams.get('all');
    
    if (all === 'true') {
      const updatedDatabase = deleteAllStudents();
      return NextResponse.json({ success: true, count: updatedDatabase.length, data: updatedDatabase });
    }
    
    if (!id) {
      return NextResponse.json({ success: false, error: 'Student ID is required' }, { status: 400 });
    }
    
    const updatedDatabase = deleteStudent(id);
    return NextResponse.json({ success: true, count: updatedDatabase.length, data: updatedDatabase });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to delete student' }, { status: 500 });
  }
}
