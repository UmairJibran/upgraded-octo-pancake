import { NextRequest, NextResponse } from 'next/server';
import { todoStorage } from '@/lib/storage';
import { createTodo, filterTodos, sortTodosByPriority } from '@/lib/todo-utils';
import { CreateTodoRequest, TodoFilter, ApiResponse } from '@/types/todo';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Parse query parameters
    const priorityParam = searchParams.get('priority');
    const filter: TodoFilter = {
      status: (searchParams.get('status') as 'all' | 'completed' | 'pending') || 'all',
      priority: (priorityParam === 'low' || priorityParam === 'medium' || priorityParam === 'high') ? priorityParam : undefined,
      category: searchParams.get('category') || undefined,
      search: searchParams.get('search') || undefined,
    };

    // Get all todos from storage
    const allTodos = await todoStorage.findAll();
    
    // Apply filters
    let filteredTodos = filterTodos(allTodos, filter);
    
    // Sort by priority and completion status
    filteredTodos = sortTodosByPriority(filteredTodos);

    const response: ApiResponse = {
      success: true,
      data: {
        todos: filteredTodos,
        total: filteredTodos.length,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching todos:', error);
    
    const response: ApiResponse = {
      success: false,
      error: 'Failed to fetch todos',
    };

    return NextResponse.json(response, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: CreateTodoRequest = await request.json();
    
    // Validate required fields
    if (!body.title || typeof body.title !== 'string' || body.title.trim() === '') {
      const response: ApiResponse = {
        success: false,
        error: 'Title is required and must be a non-empty string',
      };
      return NextResponse.json(response, { status: 400 });
    }

    // Create new todo
    const newTodo = createTodo({
      title: body.title.trim(),
      description: body.description?.trim(),
      priority: body.priority || 'medium',
      category: body.category?.trim(),
      dueDate: body.dueDate ? new Date(body.dueDate) : undefined,
    });

    // Save to storage
    const savedTodo = await todoStorage.create(newTodo);

    const response: ApiResponse = {
      success: true,
      data: savedTodo,
      message: 'Todo created successfully',
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error('Error creating todo:', error);
    
    const response: ApiResponse = {
      success: false,
      error: 'Failed to create todo',
    };

    return NextResponse.json(response, { status: 500 });
  }
}