export const addTodo = ({ text, priority = "mid", due = "", category = "personal" }) => ({
  type: "ADD_TODO",
  payload: {
    id: crypto.randomUUID?.() ?? String(Date.now() + Math.random()),
    text: text.trim(),
    priority,
    category,
    due,
    done: false,
    createdAt: Date.now(),
  },
});
export const toggleTodo = (id) => ({ type: "TOGGLE_TODO", id });
export const editTodo = (id, text) => ({ type: "EDIT_TODO", id, text });
export const deleteTodo = (id) => ({ type: "DELETE_TODO", id });
export const undoDelete = () => ({ type: "UNDO_DELETE" });
export const dismissUndo = () => ({ type: "DISMISS_UNDO" });
export const clearDone = () => ({ type: "CLEAR_DONE" });
export const reorderTodos = (from, to) => ({ type: "REORDER_TODOS", from, to });
