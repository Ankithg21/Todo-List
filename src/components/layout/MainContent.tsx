import React, { useState } from 'react';
import { Plus, CheckSquare2, Filter, MoreVertical } from 'lucide-react';
import { Button } from '../ui/Button';
import { TodoItem } from '../todo/TodoItem';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { CreateTodoItemModal } from '../todo/CreateTodoItemModal';
import { EditTodoItemModal } from '../todo/EditTodoItemModal';
import { useTodoItems } from '../../hooks/useTodoItems';
import { Database } from '../../lib/supabase';
import { formatDate } from '../../lib/utils';
import { toast } from 'sonner';

type TodoList = Database['public']['Tables']['todo_lists']['Row'];
type TodoItem = Database['public']['Tables']['todo_items']['Row'];

interface MainContentProps {
  selectedList: TodoList | null;
}

export function MainContent({ selectedList }: MainContentProps) {
  const { todoItems, loading, toggleTodoItem, deleteTodoItem } = useTodoItems(selectedList?.id || null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingItem, setEditingItem] = useState<TodoItem | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');

  const filteredItems = todoItems.filter(item => {
    if (filter === 'pending') return !item.completed;
    if (filter === 'completed') return item.completed;
    return true;
  });

  const completedCount = todoItems.filter(item => item.completed).length;
  const totalCount = todoItems.length;

  const handleToggleItem = async (id: string, completed: boolean) => {
    try {
      await toggleTodoItem(id, completed);
      toast.success(completed ? 'Task completed!' : 'Task reopened!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update task');
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    
    try {
      await deleteTodoItem(id);
      toast.success('Task deleted successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete task');
    }
  };

  if (!selectedList) {
    return (
      <div className="flex-1 flex items-center justify-center bg-white">
        <div className="text-center">
          <CheckSquare2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-600 mb-2">
            Select a list to get started
          </h2>
          <p className="text-gray-500">
            Choose a todo list from the sidebar to view and manage tasks
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{selectedList.name}</h2>
            {selectedList.description && (
              <p className="text-gray-600 mt-1">{selectedList.description}</p>
            )}
            <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
              <span>Created {formatDate(selectedList.created_at)}</span>
              <span>•</span>
              <span>{completedCount} of {totalCount} completed</span>
            </div>
          </div>
          <Button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Task</span>
          </Button>
        </div>

        {/* Progress Bar */}
        {totalCount > 0 && (
          <div className="mt-4">
            <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
              <span>Progress</span>
              <span>{Math.round((completedCount / totalCount) * 100)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-green-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(completedCount / totalCount) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Filter Tabs */}
        <div className="flex items-center space-x-1 mt-4">
          <Filter className="w-4 h-4 text-gray-500 mr-2" />
          {[
            { key: 'all', label: 'All', count: totalCount },
            { key: 'pending', label: 'Pending', count: totalCount - completedCount },
            { key: 'completed', label: 'Completed', count: completedCount },
          ].map(({ key, label, count }) => (
            <button
              key={key}
              onClick={() => setFilter(key as typeof filter)}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                filter === key
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              {label} ({count})
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {loading ? (
          <div className="flex justify-center py-8">
            <LoadingSpinner />
          </div>
        ) : filteredItems.length > 0 ? (
          <div className="space-y-3">
            {filteredItems.map((item) => (
              <TodoItem
                key={item.id}
                item={item}
                onToggle={handleToggleItem}
                onEdit={setEditingItem}
                onDelete={handleDeleteItem}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <CheckSquare2 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-2">
              {filter === 'all' ? 'No tasks yet' : `No ${filter} tasks`}
            </p>
            {filter === 'all' && (
              <Button
                onClick={() => setShowCreateModal(true)}
                variant="outline"
                className="mt-4"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add your first task
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      <CreateTodoItemModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        listId={selectedList.id}
      />
      
      <EditTodoItemModal
        isOpen={!!editingItem}
        onClose={() => setEditingItem(null)}
        todoItem={editingItem}
        listId={selectedList.id}
      />
    </div>
  );
}