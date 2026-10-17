import { Provider } from "react-redux";
import ToDoList from "./component/ToDoList";
import store from "./redux/store";

export default function App() {
  return (
    <Provider store={store}>
      <ToDoList />
    </Provider>
  );
}
