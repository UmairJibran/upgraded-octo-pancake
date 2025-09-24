export interface Todo {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: Priority;
  category?: string;
  dueDate?: Date | string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export type Priority = 'low' | 'medium' | 'high';

export interface CreateTodoRequest {
  title: string;
  description?: string;
  priority?: Priority;
  category?: string;
  dueDate?: string; // ISO string format
}

export interface UpdateTodoRequest {
  title?: string;
  description?: string;
  completed?: boolean;
  priority?: Priority;
  category?: string;
  dueDate?: string; // ISO string format
}

export interface TodoFilter {
  status?: 'all' | 'completed' | 'pending';
  priority?: Priority;
  category?: string;
  search?: string;
}

export interface TodoResponse {
  todos: Todo[];
  total: number;
  page?: number;
  limit?: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}