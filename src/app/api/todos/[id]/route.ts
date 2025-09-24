import { NextRequest, NextResponse } from 'next/server';
import { todoStorage } from '@/lib/storage';
import { UpdateTodoRequest, ApiResponse, Todo } from '@/types/todo';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    const todo = await todoStorage.findById(id);
    
    if (!todo) {
      const response: ApiResponse = {
        success: false,
        error: 'Todo not found',
      };
      return NextResponse.json(response, { status: 404 });
    }

    const response: ApiResponse = {
      success: true,
      data: todo,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching todo:', error);
    
    const response: ApiResponse = {
      success: false,
      error: 'Failed to fetch todo',
    };

    return NextResponse.json(response, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body: UpdateTodoRequest = await request.json();
    
    // Validate that at least one field is being updated
    if (Object.keys(body).length === 0) {
      const response: ApiResponse = {
        success: false,
        error: 'At least one field must be provided for update',
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Prepare update data with proper types
    const updateData: Partial<Todo> = {};
    
    if (body.title !== undefined) {
      if (typeof body.title !== 'string' || body.title.trim() === '') {
        const response: ApiResponse = {
          success: false,
          error: 'Title must be a non-empty string',
        };
        return NextResponse.json(response, { status: 400 });
      }
      updateData.title = body.title.trim();
    }
    
    if (body.description !== undefined) {
      updateData.description = body.description?.trim();
    }
    
    if (body.completed !== undefined) {
      updateData.completed = body.completed;
    }
    
    if (body.priority !== undefined) {
      updateData.priority = body.priority;
    }
    
    if (body.category !== undefined) {
      updateData.category = body.category?.trim();
    }
    
    if (body.dueDate !== undefined) {
      updateData.dueDate = body.dueDate ? new Date(body.dueDate) : undefined;
    }

    // Update todo
    const updatedTodo = await todoStorage.update(id, updateData);
    
    if (!updatedTodo) {
      const response: ApiResponse = {
        success: false,
        error: 'Todo not found',
      };
      return NextResponse.json(response, { status: 404 });
    }

    const response: ApiResponse = {
      success: true,
      data: updatedTodo,
      message: 'Todo updated successfully',
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error updating todo:', error);
    
    const response: ApiResponse = {
      success: false,
      error: 'Failed to update todo',
    };

    return NextResponse.json(response, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    const deleted = await todoStorage.delete(id);
    
    if (!deleted) {
      const response: ApiResponse = {
        success: false,
        error: 'Todo not found',
      };
      return NextResponse.json(response, { status: 404 });
    }

    const response: ApiResponse = {
      success: true,
      message: 'Todo deleted successfully',
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error deleting todo:', error);
    
    const response: ApiResponse = {
      success: false,
      error: 'Failed to delete todo',
    };

    return NextResponse.json(response, { status: 500 });
  }
}