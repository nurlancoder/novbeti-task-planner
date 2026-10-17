import { legacy_createStore as createStore } from "redux";
import todoReducer from "./reducer";

const KEY = "novbeti.todos.v1";

const load = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? { todos: saved, lastDeleted: null } : undefined;
  } catch {
    return undefined;
  }
};

const store = createStore(todoReducer, load());

store.subscribe(() => {
  try {
    localStorage.setItem(KEY, JSON.stringify(store.getState().todos));
  } catch {
    /* yaddaş doludur və ya əlçatmazdır */
  }
});

export default store;
