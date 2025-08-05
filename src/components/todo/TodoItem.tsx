import React, { useState } from 'react';
import { Check, Clock, MoreVertical, Edit3, Trash2, AlertCircle } from 'lucide-react';
import { Database } from '../../lib/supabase';
import { formatDateTime } from '../../lib/utils';

type TodoItem = Database['public']['Tables']['todo_items']['Row'];

interface TodoItemProps {
  item: TodoItem;
  onToggle: (id: string, completed: boolean) => void;
  onEdit: (item: TodoItem) => void;
  onDelete: (id: string) => void;
}

export function TodoItem({ item, onToggle, onEdit, onDelete }: TodoItemProps) {
  const [showMenu, setShowMenu] = useState(false);

  const priorityColors = {
    low: 'text-green-600',
    medium: 'text-yellow-600',
    high: 'text-red-600',
  };

  const isOverdue = item.due_date && new Date(item.due_date) < new Date() && !item.completed;

  return (
    <div className={`bg-white rounded-lg border p-4 transition-all duration-200 hover:shadow-sm ${
      item.completed ? 'opacity-60' : ''
    }`}>
      <div className="flex items-start space-x-3">
        <button
          onClick={() => onToggle(item.id, !item.completed)}
          className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
            item.completed
              ? 'bg-green-500 border-green-500 text-white'
              : 'border-gray-300 hover:border-green-500'
          }`}
        >
          {item.completed && <Check className="w-3 h-3" />}
        </button>

        <div className="flex-1 min-w-0">
          <h4 className={`font-medium ${item.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
            {item.title}
          </h4>
          
          {item.description && (
            <p className="text-sm text-gray-600 mt-1">{item.description}</p>
          )}

          <div className="flex items-center space-x-4 mt-2 text-xs">
            <span className={`flex items-center ${priorityColors[item.priority]}`}>
              <AlertCircle className="w-3 h-3 mr-1" />
              {item.priority.charAt(0).toUpperCase() + item.priority.slice(1)}
            </span>
            
            {item.due_date && (
              <span className={`flex items-center ${isOverdue ? 'text-red-600' : 'text-gray-500'}`}>
                <Clock className="w-3 h-3 mr-1" />
                {formatDateTime(item.due_date)}
                {isOverdue && ' (Overdue)'}
              </span>
            )}
          </div>
        </div>

        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-1 rounded-md hover:bg-gray-100 transition-colors"
          >
            <MoreVertical className="w-4 h-4 text-gray-500" />
          </button>

          {showMenu && (
            <div className="absolute right-0 top-8 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-10 min-w-[120px]">
              <button
                onClick={() => {
                  onEdit(item);
                  setShowMenu(false);
                }}
                className="flex items-center w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                <Edit3 className="w-4 h-4 mr-2" />
                Edit
              </button>
              <button
                onClick={() => {
                  onDelete(item.id);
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

      {showMenu && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => setShowMenu(false)}
        />
      )}
    </div>
  );
}