import { Alert, Button, FormControl, FormLabel, Input, Sheet, Typography } from "@mui/joy";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { ChangePasswordInterface } from "../Components/InterfaceModels";
import { Visibility } from "@mui/icons-material";
import api from "../API/api";

function Login (){
    
    const[formValues, setFormValues] = useState<ChangePasswordInterface>({
        currentPass: "",
        newPassword: "",
        confirmPass: ""
    })
    const[errorMessage, setErrorMessage] = useState("")
    const naviagte = useNavigate()
    const goBack = () => {
        naviagte('/')
    }

// ------------ TO MAKE THE INPUT FIELD WORKS, HANDLE THE CHANGE 'Carefully' ^^ -------------
    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {

        const name = event.target.name;
        const value = event.target.value;
        setFormValues({...formValues, //making a copy of the prev data
            [name]: value
        })
    }
// ------------- HAndling LogIn ------------------
    const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        // VALIDATIONS
        if(formValues.newPassword !== formValues.confirmPass){
            setErrorMessage("Your new password does not match the confirm password.");
        }
        if(formValues.newPassword === formValues.currentPass){
            setErrorMessage("Your new password should not match the current password.");
        }
        // try{
        //     const response = await api.post('/changePassword',{
        //         newPassword: formValues.newPassword,
        //         confirmPassword: formValues.confirmPass,
        //     },
        //     {
        //         params: {
        //             currentPassword: formValues.currentPass,
        //         }
        //     });
        //     const data = response.data;
        // }
        // catch (error){
        //     console.log("Error: ", error)
        // }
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
            }}>
            <Typography level="h2" sx={{
                my: 2,
                m: 'auto',
                color: '#F4F1EA',
            }}>
                Change Password <Visibility />
            </Typography>
            <form onSubmit={handleSubmit}>
                <FormControl required>
                    <FormLabel sx={{mt: 2, color: '#F4F1EA', }}>Current Password</FormLabel>
                    <Input sx={{
                        bgcolor: "white",
                        color: "black",
                        border: "none",
                        '&:focus-within::before': {
                            // This acts as the focus border/outline ring
                            boxShadow: '0 0 0 1px #96725a',
                    },
                    }}
                        type="password"
                        placeholder="Enter your old password here"
                        name="currentPass"
                        value={formValues.currentPass}
                        onChange={handleChange}
                    />
                </FormControl>
                <FormControl required>
                    <FormLabel sx={{mt: 2, color: '#F4F1EA', }}>New Password</FormLabel>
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
                        placeholder="Enter your new password"
                        name="newPassword"
                        value={formValues.newPassword}
                        onChange={handleChange}
                    />
                </FormControl>
                <FormControl required>
                    <FormLabel sx={{mt: 2, color: '#F4F1EA', }}>Confirm New Password</FormLabel>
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
                        placeholder="Confirm your new password"
                        name="confirmPass"
                        value={formValues.confirmPass}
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
                    Set new Password
                </Button>
                <Button onClick={goBack} type="button" sx={{width: 1, mt: 2, bgcolor: '#9c7c67', '&:hover': {bgcolor: '#ab8871' }, }} >
                    Cancel
                </Button>
            </form>

        </Sheet>
    )
}

export default Login