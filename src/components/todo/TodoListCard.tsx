import React, { useState } from 'react';
import { MoreVertical, Edit3, Trash2, Calendar } from 'lucide-react';
import { Database } from '../../lib/supabase';
import { formatDate } from '../../lib/utils';
import { Button } from '../ui/Button';

type TodoList = Database['public']['Tables']['todo_lists']['Row'];

interface TodoListCardProps {
  todoList: TodoList;
  onSelect: (list: TodoList) => void;
  onEdit: (list: TodoList) => void;
  onDelete: (id: string) => void;
  isSelected: boolean;
}

export function TodoListCard({ todoList, onSelect, onEdit, onDelete, isSelected }: TodoListCardProps) {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <div
      className={`relative bg-white rounded-lg border-2 p-4 cursor-pointer transition-all duration-200 hover:shadow-md ${
        isSelected ? 'border-blue-500 shadow-md' : 'border-gray-200 hover:border-gray-300'
      }`}
      onClick={() => onSelect(todoList)}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 truncate">{todoList.name}</h3>
          {todoList.description && (
            <p className="text-sm text-gray-600 mt-1 line-clamp-2">{todoList.description}</p>
          )}
          <div className="flex items-center text-xs text-gray-500 mt-2">
            <Calendar className="w-3 h-3 mr-1" />
            {formatDate(todoList.created_at)}
          </div>
        </div>

        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
            }}
            className="p-1 rounded-md hover:bg-gray-100 transition-colors"
          >
            <MoreVertical className="w-4 h-4 text-gray-500" />
          </button>

          {showMenu && (
            <div className="absolute right-0 top-8 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-10 min-w-[120px]">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(todoList);
                  setShowMenu(false);
                }}
                className="flex items-center w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                <Edit3 className="w-4 h-4 mr-2" />
                Edit
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(todoList.id);
                  setShowMenu(false);
                }}
                className="flex items-center w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Click outside to close menu */}
      {showMenu && (
        <div
          className="fixed inset-0 z-0"
          onClick={(e) => {
            e.stopPropagation();
            setShowMenu(false);
          }}
        />
      )}
    </div>
  );
}