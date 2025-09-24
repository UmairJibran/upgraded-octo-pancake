'use client';

import { useState } from 'react';
import { TodoFilter, Priority } from '@/types/todo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Search, Filter, X } from 'lucide-react';

interface FilterBarProps {
  onFilterChange: (filter: TodoFilter) => void;
  currentFilter: TodoFilter;
}

export function FilterBar({ onFilterChange, currentFilter }: FilterBarProps) {
  const [searchTerm, setSearchTerm] = useState(currentFilter.search || '');

  const handleStatusFilter = (status: 'all' | 'completed' | 'pending') => {
    onFilterChange({ ...currentFilter, status });
  };

  const handlePriorityFilter = (priority: Priority | 'all') => {
    onFilterChange({ 
      ...currentFilter, 
      priority: priority === 'all' ? undefined : priority 
    });
  };

  const handleCategoryFilter = (category: string) => {
    onFilterChange({ 
      ...currentFilter, 
      category: category || undefined 
    });
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    onFilterChange({ ...currentFilter, search: value || undefined });
  };

  const clearFilters = () => {
    setSearchTerm('');
    onFilterChange({});
  };

  const hasActiveFilters = currentFilter.status !== 'all' || 
    currentFilter.priority || 
    currentFilter.category || 
    currentFilter.search;

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          placeholder="Search todos..."
          value={searchTerm}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleSearchChange(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Filter Buttons */}
      <div className="flex flex-wrap gap-4 items-center">
        {/* Status Filter */}
        <div className="flex gap-2">
          <Button
            variant={currentFilter.status === 'all' || !currentFilter.status ? 'default' : 'outline'}
            size="sm"
            onClick={() => handleStatusFilter('all')}
          >
            All
          </Button>
          <Button
            variant={currentFilter.status === 'pending' ? 'default' : 'outline'}
            size="sm"
            onClick={() => handleStatusFilter('pending')}
          >
            Pending
          </Button>
          <Button
            variant={currentFilter.status === 'completed' ? 'default' : 'outline'}
            size="sm"
            onClick={() => handleStatusFilter('completed')}
          >
            Completed
          </Button>
        </div>

        {/* Priority Filter */}
        <Select
          value={currentFilter.priority || 'all'}
          onValueChange={(value) => handlePriorityFilter(value as Priority | 'all')}
        >
          <SelectTrigger className="w-40">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priorities</SelectItem>
            <SelectItem value="high">High Priority</SelectItem>
            <SelectItem value="medium">Medium Priority</SelectItem>
            <SelectItem value="low">Low Priority</SelectItem>
          </SelectContent>
        </Select>

        {/* Category Filter */}
        <Input
          placeholder="Filter by category..."
          value={currentFilter.category || ''}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleCategoryFilter(e.target.value)}
          className="w-48"
        />

        {/* Clear Filters */}
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            <X className="h-4 w-4 mr-1" />
            Clear
          </Button>
        )}
      </div>

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2">
          {currentFilter.status && currentFilter.status !== 'all' && (
            <Badge variant="secondary">
              Status: {currentFilter.status}
              <X 
                className="h-3 w-3 ml-1 cursor-pointer" 
                onClick={() => handleStatusFilter('all')}
              />
            </Badge>
          )}
          {currentFilter.priority && (
            <Badge variant="secondary">
              Priority: {currentFilter.priority}
              <X 
                className="h-3 w-3 ml-1 cursor-pointer" 
                onClick={() => handlePriorityFilter('all')}
              />
            </Badge>
          )}
          {currentFilter.category && (
            <Badge variant="secondary">
              Category: {currentFilter.category}
              <X 
                className="h-3 w-3 ml-1 cursor-pointer" 
                onClick={() => handleCategoryFilter('')}
              />
            </Badge>
          )}
          {currentFilter.search && (
            <Badge variant="secondary">
              Search: &quot;{currentFilter.search}&quot;
              <X 
                className="h-3 w-3 ml-1 cursor-pointer" 
                onClick={() => handleSearchChange('')}
              />
            </Badge>
          )}
        </div>
      )}
    </div>
  );
}