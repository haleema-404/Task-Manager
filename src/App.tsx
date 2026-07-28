import { BrowserRouter, Route, Routes } from "react-router-dom";
// React library to route to differet views
import SignUp from "./Pages/SignUp";
import Login from "./Pages/Login";
import TodoList from "./Pages/TaskManager";
import { AuthProvider } from "./Components/AuthContext";
import { PrivateRoutes } from "./Components/ProtectedRoutes";
import ChangePassword from "./Pages/ChangePassword";


function App (){
    return(
        <AuthProvider>
            <BrowserRouter>
                <Routes> {/*All the Routes of the formed application */}
                    {/*there geoes the path to the pages that are to be protected */}
                    <Route element={<PrivateRoutes />}> 
                        <Route element={<TodoList />} path="/" />
                        <Route path="/ChangePassword" element={<ChangePassword />} />
                    </Route>
                    <Route path="/SignUp" element={<SignUp />} />
                    <Route path="/Login" element={<Login />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    )
}

export default App;