import {useState } from "react";
import { Link, useNavigate } from "react-router-dom"
import FormControl from "@mui/joy/FormControl";
import FormLabel from "@mui/joy/FormLabel";
import Input from "@mui/joy/Input";
import { Alert, Typography } from "@mui/joy";
import Sheet from "@mui/joy/Sheet";
import Button from "@mui/joy/Button";
import JoyLink from "@mui/joy/Link";
import type { LoginModel } from "../Components/InterfaceModels";
import api from "../API/api";
import { useAuth } from "../Components/AuthContext";

function Login (){
    const[LoginData, setLoginData]= useState<LoginModel>({
        email: "",
        password: ""
    })
    const [errorMessage, setErrorMessage] = useState("")
    const navigate = useNavigate();
    const{ login } = useAuth(); 

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const email = event.target.name;
        const value = event.target.value;
        setLoginData({...LoginData, 
            [email]: value
        })
    }
// ------------- HAndling LogIn ------------------
    const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
        event.preventDefault()
        try {
        const response = await api.post('/login', {
            email: LoginData.email,
            password: LoginData.password
        });
        const data = response.data;
        console.log("What is being send by the backend??", data)
        // --- SUCCESS HANDLING ---
        // 1. Save the token to local storage so the app knows you are logged in
        login(data.access_token);
        navigate('/'); 
        } 
        catch (error: any) {
        console.error("Backend login error:", error);
        const errorMsg = error.response.data.detail
        setErrorMessage(errorMsg);
        }

    };

    return (
        <Sheet
            variant="outlined"
            sx={{
                maxWidth: 400,
                mx: 'auto',     // Centers the form horizontally
                my: 19,          // Vertical margin from top/bottom of the page
                p: 4,           // Padding inside the card
                borderRadius: 'md',
                border: "none",
                boxShadow: 'md',
                bgcolor: '#4A3B32',
                display: 'flex',
                flexDirection: 'column',
                gap: 3,         // Standardized spacing between elements
            }}
        >
            <div style={{ textAlign: 'center' }}>
                <Typography level="h3" sx={{ color: '#F4F1EA', mb: 0.5, fontWeight: 'xl' }}>
                    Welcome Back
                </Typography>
                <Typography level="body-sm" sx={{ color: 'rgba(244, 241, 234, 0.7)' }}>
                    Please enter your details to log in.
                </Typography>
            </div>
            <form onSubmit={handleSubmit}>

                <FormControl required>
                    <FormLabel sx={{mt: 2, color: '#F4F1EA', }}>Email</FormLabel>
                    <Input sx={{
                        bgcolor: "white",
                        color: "black",
                        border: "none",
                        '&:focus-within::before': {
                            // This acts as the focus border/outline ring
                            boxShadow: '0 0 0 1px #96725a',
                    },
                    }}
                        type="email"
                        placeholder="Enter email here"
                        name="email"
                        value={LoginData.email}
                        onChange={handleChange}
                    />
                </FormControl>
            
                <FormControl required>
                    <FormLabel sx={{mt: 2, color: '#F4F1EA', }}>Password</FormLabel>
                    <Input sx={{
                        bgcolor: "white",
                        color: "black",
                        border: "none",
                        '&:focus-within::before': {
                            // This acts as the focus border/outline ring
                            boxShadow: '0 0 0 1px #9c7c67',
                    },
                    }}
                        type="password"
                        placeholder="Enter password here"
                        name="password"
                        value={LoginData.password}
                        onChange={handleChange}
                    />
                </FormControl>

                {errorMessage && 
                <Alert variant="soft" 
                color="danger"
                sx={{ mt: 3, mb: 0}} >
                    {errorMessage}
                </Alert>
                }
                <Button type="submit" sx={{width: 1, mt: 2, bgcolor: '#9c7c67', '&:hover': {bgcolor: '#ab8871' }, }} >
                    Login
                </Button>

                <Typography sx={{ textAlign: 'center' ,fontSize: 'sm', color: '#F4F1EA' }}>
                    Don't have an account? 
                    <JoyLink to='/SignUp' component={Link} sx={{ml: 1, color: '#9c7c67', '&:hover':{color: '#9c7c67', textDecoration: 'underline #9c7c67 2px'}, }} > SignUp</JoyLink>
                </Typography>
            </form>

        </Sheet>
    )
}

export default Login