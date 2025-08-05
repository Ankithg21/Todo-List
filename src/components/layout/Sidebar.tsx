import React from 'react';
import { Plus, List, Search } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { TodoListCard } from '../todo/TodoListCard';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { useTodoLists } from '../../hooks/useTodoLists';
import { Database } from '../../lib/supabase';

type TodoList = Database['public']['Tables']['todo_lists']['Row'];

interface SidebarProps {
  selectedList: TodoList | null;
  onSelectList: (list: TodoList) => void;
  onCreateList: () => void;
  onEditList: (list: TodoList) => void;
  onDeleteList: (id: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export function Sidebar({
  selectedList,
  onSelectList,
  onCreateList,
  onEditList,
  onDeleteList,
  searchQuery,
  onSearchChange,
}: SidebarProps) {
  const { todoLists, loading } = useTodoLists();

  const filteredLists = todoLists.filter(list =>
    list.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    list.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-80 bg-gray-50 border-r border-gray-200 flex flex-col h-full">
      <div className="p-4 border-b border-gray-200">
        <Button onClick={onCreateList} className="w-full flex items-center space-x-2">
          <Plus className="w-4 h-4" />
          <span>New List</span>
        </Button>
      </div>

      <div className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            type="text"
            placeholder="Search lists..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {loading ? (
          <div className="flex justify-center py-8">
            <LoadingSpinner />
          </div>
        ) : filteredLists.length > 0 ? (
          <div className="space-y-3">
            {filteredLists.map((list) => (
              <TodoListCard
                key={list.id}
                todoList={list}
                onSelect={onSelectList}
                onEdit={onEditList}
                onDelete={onDeleteList}
                isSelected={selectedList?.id === list.id}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <List className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">
              {searchQuery ? 'No lists found' : 'No lists yet'}
            </p>
            {!searchQuery && (
              <p className="text-sm text-gray-400 mt-2">
                Create your first list to get started
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}