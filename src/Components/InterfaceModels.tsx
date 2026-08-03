// SignUp Model
interface UsersModel {
    name: string;
    email: string;
    password: string;
    confirmPass: string;
}

// Login Model
interface LoginModel{
    email: string;
    password: string;
} 

// Todo-List Models
interface TaskModel{
    title: string;
    description: string;
    startDate: string; //DATE
    endDate: string;
}

interface SharedTaskModel{
    // title: string;
    // description: string;
    // startDate: string; //DATE
    // endDate: string;
    memberEmails: string[];
}

interface JWT_Token{
    name: string,
    email: string,
    exp: number
}

// Displaying Tasks Model
interface DisplayTaskModel{
    id: number;
    email: string;
    task_title: string;
    task_description: string;
    starts_at: string;
    ends_at: string;
    created_at: string;
}
// -------------------------// Displayint Calendar Task models ---------------------
// Represents the standard structure of the task item inside the data models
interface CalendarTask {
    id: string;
    title: string;
    description: string;
    startDate: string; // ISO String format e.g. "2026-03-15"
    endDate: string;
    createdAt: string;
}

// FOR AUTH CONTEXT/ AUTH PROTECTION
interface User{
    name: string;
    email: string;
}

interface AuthContextType{
    activeUser: User | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (token: string) => void;
    logout: () => void;
}

// FOR CHANGE PASSWORD
interface ChangePasswordInterface{
    currentPass: string;
    newPassword: string;
    confirmPass: string;
}

export type {UsersModel, LoginModel, TaskModel, SharedTaskModel, JWT_Token, DisplayTaskModel, CalendarTask, User, AuthContextType, ChangePasswordInterface }