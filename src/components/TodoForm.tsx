import React, { useState } from 'react';
import { supabase } from '../../src/supabaseClient';

interface TodoFormProps {
  fetchTodos: () => void;
}

const TodoForm: React.FC<TodoFormProps> = ({ fetchTodos }) => {
  const [task, setTask] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (task.trim() === '') return;

    setLoading(true);
    setError(null);

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setError('User not logged in');
      setLoading(false);
      return;
    }

    const { error } = await supabase
      .from('todos')
      .insert([{ user_id: user.id, task }]);

    if (error) {
      setError(error.message);
    } else {
      setTask('');
      fetchTodos();
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="mb-6">
      <div className="flex items-center border border-gray-300 rounded-md overflow-hidden shadow-sm">
        <input
          type="text"
          placeholder="What needs to be done?"
          value={task}
          onChange={(e) => setTask(e.target.value)}
          className="flex-grow p-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ease-in-out duration-150"
          disabled={loading}
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-5 py-3 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 transition ease-in-out duration-150"
          disabled={loading}
        >
          {loading ? 'Adding...' : 'Add Todo'}
        </button>
      </div>
      {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
    </form>
  );
};

export default TodoForm;
