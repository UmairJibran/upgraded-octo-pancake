import { NextResponse } from 'next/server';
import { todoStorage } from '@/lib/storage';
import { ApiResponse } from '@/types/todo';

export async function DELETE() {
  try {
    const deletedCount = await todoStorage.deleteCompleted();

    const response: ApiResponse = {
      success: true,
      data: { deletedCount },
      message: `${deletedCount} completed todos deleted successfully`,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error deleting completed todos:', error);
    
    const response: ApiResponse = {
      success: false,
      error: 'Failed to delete completed todos',
    };

    return NextResponse.json(response, { status: 500 });
  }
}