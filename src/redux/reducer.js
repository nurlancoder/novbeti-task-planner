const initialState = { todos: [], lastDeleted: null };

export const todoReducer = (state = initialState, action) => {
  switch (action.type) {
    case "ADD_TODO":
      return { ...state, todos: [action.payload, ...state.todos] };
    case "TOGGLE_TODO":
      return {
        ...state,
        todos: state.todos.map((t) => (t.id === action.id ? { ...t, done: !t.done, completedAt: t.done ? null : Date.now() } : t)),
      };
    case "EDIT_TODO":
      return {
        ...state,
        todos: state.todos.map((t) =>
          t.id === action.id && action.text.trim() ? { ...t, text: action.text.trim() } : t
        ),
      };
    case "DELETE_TODO": {
      const index = state.todos.findIndex((t) => t.id === action.id);
      if (index < 0) return state;
      return {
        ...state,
        todos: state.todos.filter((t) => t.id !== action.id),
        lastDeleted: { todo: state.todos[index], index },
      };
    }
    case "UNDO_DELETE": {
      if (!state.lastDeleted) return state;
      const { todo, index } = state.lastDeleted;
      const todos = [...state.todos];
      todos.splice(Math.min(index, todos.length), 0, todo);
      return { ...state, todos, lastDeleted: null };
    }
    case "REORDER_TODOS": {
      const from = state.todos.findIndex((t) => t.id === action.from);
      const to = state.todos.findIndex((t) => t.id === action.to);
      if (from < 0 || to < 0 || from === to) return state;
      const todos = [...state.todos];
      todos.splice(to, 0, todos.splice(from, 1)[0]);
      return { ...state, todos };
    }
    case "DISMISS_UNDO":
      return { ...state, lastDeleted: null };
    case "CLEAR_DONE":
      return { ...state, todos: state.todos.filter((t) => !t.done), lastDeleted: null };
    default:
      return state;
  }
};

export default todoReducer;
