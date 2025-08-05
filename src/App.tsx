import React, { useState } from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthForm } from './components/auth/AuthForm';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { MainContent } from './components/layout/MainContent';
import { CreateTodoListModal } from './components/todo/CreateTodoListModal';
import { EditTodoListModal } from './components/todo/EditTodoListModal';
import { LoadingSpinner } from './components/ui/LoadingSpinner';
import { useAuth } from './hooks/useAuth';
import { useTodoLists } from './hooks/useTodoLists';
import { Database } from './lib/supabase';
import { toast } from 'sonner';

type TodoList = Database['public']['Tables']['todo_lists']['Row'];

function App() {
  const { user, loading: authLoading } = useAuth();
  const { deleteTodoList } = useTodoLists();
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [selectedList, setSelectedList] = useState<TodoList | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingList, setEditingList] = useState<TodoList | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const handleDeleteList = async (id: string) => {
    if (!confirm('Are you sure you want to delete this list? All tasks will be deleted.')) {
      return;
    }

    try {
      await deleteTodoList(id);
      if (selectedList?.id === id) {
        setSelectedList(null);
      }
      toast.success('List deleted successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete list');
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!user) {
    return (
      <Router>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
          <AuthForm mode={authMode} onModeChange={setAuthMode} />
        </div>
        <Toaster position="top-right" richColors />
      </Router>
    );
  }

  return (
    <Router>
      <div className="h-screen flex flex-col bg-gray-100">
        <Header />
        
        <div className="flex-1 flex overflow-hidden">
          <Sidebar
            selectedList={selectedList}
            onSelectList={setSelectedList}
            onCreateList={() => setShowCreateModal(true)}
            onEditList={setEditingList}
            onDeleteList={handleDeleteList}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
          
          <MainContent selectedList={selectedList} />
        </div>

        {/* Modals */}
        <CreateTodoListModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
        />
        
        <EditTodoListModal
          isOpen={!!editingList}
          onClose={() => setEditingList(null)}
          todoList={editingList}
        />
      </div>

      <Toaster position="top-right" richColors />
    </Router>
  );
}

export default App;