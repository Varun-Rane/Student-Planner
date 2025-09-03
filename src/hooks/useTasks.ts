import { useState, useEffect } from 'react';
import { Task, TaskFormData } from '../types';

const TASKS_STORAGE_KEY = 'taskManager_tasks';

export const useTasks = (userId: string | undefined) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (userId) {
      loadTasks();
    }
  }, [userId]);

  const loadTasks = () => {
    try {
      const storedTasks = localStorage.getItem(TASKS_STORAGE_KEY);
      const allTasks: Task[] = storedTasks ? JSON.parse(storedTasks) : [];
      const userTasks = allTasks.filter(task => task.userId === userId);
      setTasks(userTasks);
    } catch (error) {
      console.error('Error loading tasks:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveTasks = (updatedTasks: Task[]) => {
    try {
      const storedTasks = localStorage.getItem(TASKS_STORAGE_KEY);
      const allTasks: Task[] = storedTasks ? JSON.parse(storedTasks) : [];
      
      // Remove old user tasks and add updated ones
      const otherUserTasks = allTasks.filter(task => task.userId !== userId);
      const newAllTasks = [...otherUserTasks, ...updatedTasks];
      
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(newAllTasks));
      setTasks(updatedTasks);
    } catch (error) {
      console.error('Error saving tasks:', error);
    }
  };

  const addTask = (taskData: TaskFormData) => {
    if (!userId) return;
    
    const newTask: Task = {
      id: Date.now().toString(),
      ...taskData,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      userId,
    };

    const updatedTasks = [...tasks, newTask];
    saveTasks(updatedTasks);
  };

  const updateTask = (taskId: string, updates: Partial<Task>) => {
    const updatedTasks = tasks.map(task =>
      task.id === taskId
        ? { ...task, ...updates, updatedAt: new Date().toISOString() }
        : task
    );
    saveTasks(updatedTasks);
  };

  const deleteTask = (taskId: string) => {
    const updatedTasks = tasks.filter(task => task.id !== taskId);
    saveTasks(updatedTasks);
  };

  const toggleTaskStatus = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      updateTask(taskId, { 
        status: task.status === 'pending' ? 'completed' : 'pending' 
      });
    }
  };

  return {
    tasks,
    isLoading,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskStatus,
  };
};