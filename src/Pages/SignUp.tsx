import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import FormControl from "@mui/joy/FormControl";
import FormLabel from "@mui/joy/FormLabel";
import Input from "@mui/joy/Input";
import { Alert, Box, Typography } from "@mui/joy";
import Sheet from "@mui/joy/Sheet";
import Button from "@mui/joy/Button";
import JoyLink from "@mui/joy/Link";
import type { UsersModel } from "../Components/InterfaceModels";
import api from "../API/api";

function SignUp (){
    //by adding 'User'to the useState, we are telling it is a User type data
    const [FormData, setFormData] = useState<UsersModel>({
        name: "",
        email: "",
        password: "",
        confirmPass: ""
    })
    const [errorMessage, setErrorMessage] = useState("");
    const navigate = useNavigate();

// event: React.ChangeEvent<HTMLInputElement> -----> this tells whatkind of event change is happening, in this case
// the HTML input element is being changed as described
    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const name = event.target.name;
        const value = event.target.value;
        //'GETTING' ID and the value input by the user int the fields
        // Now need to assign [setFormData] the value to the respective id while keeping the ther existing values
        // such as if the user enters only name --> only name Data will be updated and teh rest will remain same
        setFormData({...FormData, //making a copy of the prev data
            [name]: value
        })
    }

    const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) =>{
        event.preventDefault()

        // VALIDATIONS
        // passwords do not match
        if(FormData.password !== FormData.confirmPass){
            setErrorMessage("Passwords do not match. Please check again");
            return;
        }
        try {
            console.log("Sending to backend:", {
                name: FormData.name,
                email: FormData.email,
                password: FormData.password
            });
            // send the signed in data to the fastAPI backend 
            const response = await api.post('/signup', 
                {
                    name: FormData.name,
                    email: FormData.email,
                    password: FormData.password,
                })
            const data = response.data;
            // Success handling
            setFormData({
            name: "",
            email: "",
            password: "",
            confirmPass: ""
            })
            alert(data.message);
            navigate('/Login');

        } catch (error: any) {           //Now if the error occurs ; how to deal with it
            console.error("Backend connection error:", error);
            const serverMsg = error.response.data.detail
            setErrorMessage(serverMsg);
        }
    }

    return (
        <Box>
        <Sheet
            variant="outlined"
            sx={{
                maxWidth: 400,
                mx: 'auto',     // Centers the form horizontally
                my: 9,          // Vertical margin from top/bottom of the page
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
                Welcome!
            </Typography>
            <Typography level="body-sm" sx={{ color: 'rgba(244, 241, 234, 0.7)' }}>
                Please enter your details to sign up.
            </Typography>
        </div>
            <form onSubmit={handleSubmit}>

                <FormControl required>
                    <FormLabel sx={{mt: 2, color: '#F4F1EA', }}>Username</FormLabel>
                    <Input sx={{
                        bgcolor: "white",
                        color: "black",
                        border: "none",
                        '&:focus-within::before': {
                            // This acts as the focus border/outline ring
                            boxShadow: '0 0 0 2px #9c7c67',
                    },
                    }}
                        type="text"
                        placeholder="Enter username here"
                        name="name"
                        value={FormData.name}
                        onChange={handleChange}
                    />
                </FormControl>

                <FormControl required>
                    <FormLabel sx={{mt: 2, color: '#F4F1EA', }}>E-mail</FormLabel>
                    <Input sx={{
                        bgcolor: "white",
                        color: "black",
                        border: "none",
                        '&:focus-within::before': {
                            // This acts as the focus border/outline ring
                            boxShadow: '0 0 0 1px #9c7c67',
                    },
                    }}
                        type="email"
                        placeholder="Enter email here"
                        name="email"
                        value={FormData.email}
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
                        value={FormData.password}
                        onChange={handleChange}
                    />
                </FormControl>
                
                <FormControl>
                    <FormLabel sx={{mt: 2, color: '#F4F1EA', }}>Confirm Password</FormLabel>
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
                        placeholder="Confirm password here"
                        name="confirmPass"
                        value={FormData.confirmPass}
                        onChange={handleChange}
                    />
                </FormControl>

                {/* Putting the condittional statement that only if there is an error state then displaythe alert */}
                {errorMessage && 
                <Alert variant="soft" 
                color="danger"
                sx={{ mt: 3, mb: 0}}  >
                    {errorMessage}
                </Alert>
                }
                <Button type="submit" sx={{width: 1, mt: 2, bgcolor: '#9c7c67', '&:hover': {bgcolor: '#ab8871' }, }} >
                    Sign UP
                </Button>

                <Typography sx={{ textAlign: 'center' ,fontSize: 'sm', color: '#F4F1EA' }}>
                    Already have an account? 
                    <JoyLink to='/Login' component={Link} sx={{ml: 1, color: '#9c7c67', '&:hover':{color: '#9c7c67', textDecoration: 'underline #9c7c67 2px'}, }} > Login</JoyLink>
                </Typography>
            </form>

        </Sheet>
        </Box>
    )
}

export default SignUp