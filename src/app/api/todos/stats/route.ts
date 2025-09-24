import { NextResponse } from 'next/server';
import { todoStorage } from '@/lib/storage';
import { ApiResponse } from '@/types/todo';

export async function GET() {
  try {
    const [stats, categories] = await Promise.all([
      todoStorage.getStats(),
      todoStorage.getCategories(),
    ]);

    const response: ApiResponse = {
      success: true,
      data: {
        ...stats,
        categories,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching stats:', error);
    
    const response: ApiResponse = {
      success: false,
      error: 'Failed to fetch stats',
    };

    return NextResponse.json(response, { status: 500 });
  }
}