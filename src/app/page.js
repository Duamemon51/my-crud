"use client";

import { useState, useEffect } from "react";

export default function Home() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [currentTask, setCurrentTask] = useState(null);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await fetch("/api/tasks");
      if (!res.ok) throw new Error(`Failed to fetch tasks: ${res.status}`);
      const data = await res.json();
      if (data.success) {
        setTasks(data.data);
      }
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  };

  const addTask = async (e) => {
    e.preventDefault();
    if (!title || !description) return;
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Failed to add task: ${res.status} - ${errorText}`);
      }

      const data = await res.json();
      if (data.success) {
        setTasks([...tasks, data.data]);
        setTitle("");
        setDescription("");
      }
    } catch (error) {
      console.error("Error adding task:", error);
    }
  };

  const updateTask = async (e) => {
    e.preventDefault();
    if (!currentTask || !title || !description) return;
    try {
      const res = await fetch(`/api/tasks/${currentTask._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Failed to update task: ${res.status} - ${errorText}`);
      }

      const data = await res.json();
      if (data.success) {
        setTasks(
          tasks.map((task) =>
            task._id === currentTask._id
              ? { ...task, title: data.data.title, description: data.data.description }
              : task
          )
        );
        setIsEditing(false);
        setCurrentTask(null);
        setTitle("");
        setDescription("");
      }
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const deleteTask = async (id) => {
    try {
      const res = await fetch(`/api/tasks/${id}`, { method: "DELETE" });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Failed to delete task: ${res.status} - ${errorText}`);
      }

      setTasks(tasks.filter((task) => task._id !== id));
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  };

  const startEdit = (task) => {
    setIsEditing(true);
    setCurrentTask(task);
    setTitle(task.title);
    setDescription(task.description);
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setCurrentTask(null);
    setTitle("");
    setDescription("");
  };

  return (
    <div className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-slate-800 dark:to-slate-900 min-h-screen py-12 px-4 sm:px-6 lg:px-8 text-gray-800 dark:text-gray-200">
      <div className="max-w-xl mx-auto bg-white dark:bg-slate-700 shadow-xl rounded-lg overflow-hidden">
        <div className="px-6 py-8">
          <h1 className="text-4xl font-extrabold text-center mb-8 text-gray-900 dark:text-white">
            My Tasks
          </h1>

          {/* Form */}
          <form
            onSubmit={isEditing ? updateTask : addTask}
            className="mb-8 p-6 bg-gray-50 dark:bg-slate-800 rounded-lg shadow-inner"
          >
            <div className="mb-4">
              <label htmlFor="title" className="block text-sm font-medium mb-1">
                Task Title
              </label>
              <input
                id="title"
                type="text"
                placeholder="Enter a task title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white dark:bg-slate-900 text-gray-900 dark:text-gray-200 placeholder-gray-400"
              />
            </div>
            <div className="mb-6">
              <label
                htmlFor="description"
                className="block text-sm font-medium mb-1"
              >
                Task Description
              </label>
              <textarea
                id="description"
                placeholder="Describe your task"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white dark:bg-slate-900 text-gray-900 dark:text-gray-200 placeholder-gray-400"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-md font-semibold text-white transition duration-300 transform hover:scale-105"
              style={{
                background: isEditing
                  ? "linear-gradient(135deg, #10B981, #059669)"
                  : "linear-gradient(135deg, #3B82F6, #2563EB)",
              }}
            >
              {isEditing ? "Update Task" : "Add Task"}
            </button>
            {isEditing && (
              <button
                type="button"
                onClick={cancelEdit}
                className="w-full py-3 mt-4 rounded-md font-semibold text-gray-800 dark:text-gray-200 transition duration-300 transform hover:scale-105"
                style={{
                  background: "linear-gradient(135deg, #E5E7EB, #D1D5DB)",
                }}
              >
                Cancel Edit
              </button>
            )}
          </form>

          {/* Task List */}
          <div>
            {tasks.length === 0 ? (
              <p className="text-center text-gray-500 dark:text-gray-400 text-lg">
                No tasks found. Add one!
              </p>
            ) : (
              tasks.map((task) => (
                <div
                  key={task._id}
                  className="p-6 mb-4 bg-white dark:bg-slate-700 rounded-lg shadow-md flex justify-between items-start transition-transform transform hover:scale-[1.01]"
                >
                  <div>
                    <h2 className="text-xl font-bold mb-1 text-gray-900 dark:text-white">
                      {task.title}
                    </h2>
                    <p className="text-gray-600 dark:text-gray-300">
                      {task.description}
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <button
                      onClick={() => startEdit(task)}
                      className="px-4 py-2 rounded-md font-semibold text-white transition-colors duration-200 bg-yellow-500 hover:bg-yellow-600"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteTask(task._id)}
                      className="px-4 py-2 rounded-md font-semibold text-white transition-colors duration-200 bg-red-500 hover:bg-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
