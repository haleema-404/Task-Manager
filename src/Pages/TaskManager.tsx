import { Box, Button, FormControl, FormLabel, Input, Modal, ModalClose, ModalDialog, Sheet, Table, Textarea, Typography, IconButton } from "@mui/joy";
import AddIcon from '@mui/icons-material/Add';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import SearchIcon from '@mui/icons-material/Search';
import AssignmentTurnedIn from '@mui/icons-material/AssignmentTurnedIn'
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import KeyboardArrowLeft from "@mui/icons-material/KeyboardArrowLeft";
import KeyboardArrowRight from "@mui/icons-material/KeyboardArrowRight";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom"
import { type TaskModel, type DisplayTaskModel, type SharedTaskModel } from "../Components/InterfaceModels.tsx";
import api from '../API/api.ts'
import { useAuth } from "../Components/AuthContext.tsx";
import { ToggleButton, type ViewMode } from "../Components/ToggleButton.tsx";
import { TaskCalendar } from "../Components/TaskCalendar.tsx";
import ProfileDropdown from "../Components/ProfileDropdown.tsx";
// import SharedTasks from "../Components/SharedTasks.tsx";

function TodoList(){
    // ============ STATES DECLARATIONS ==========
    const navigate = useNavigate()
    // ----------------- Variables for when adding a New Task
    const[open, setOpen] = useState<boolean>(false)     //------------ Modal status
    const [TaskData, setTaskData] = useState<TaskModel>({
        title: "",
        description: "",
        startDate: "",
        endDate: ""
    });
    // ------------------ Shared Task State -----------------------
    const[sharedOpen, setSharedOpen] = useState<boolean>(false)
    const[sharedTaskData, setSharedTaskData] = useState<SharedTaskModel>({
        title: "",
        description: "",
        startDate: "",
        endDate: "",
        memberEmails: [""],
    })

    // ----------------- Holds the task currently being edited. If null, modal is closed or in "Add Mode"
    const [editingTask, setEditingTask] = useState<DisplayTaskModel | null>(null);
    // Handling the auth protection
    const{activeUser} = useAuth() 
    // ----------------- State to display the Tasks to the user screen 
    const [displayTask, setDisplayTask] = useState<DisplayTaskModel[]>([])
    const [calendarTask, setCalendarTask] = useState<DisplayTaskModel[]>([])
    const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
    const [searchVal, setSearchVal] = useState<string>("");
    const [totalItems, setTotalItems] = useState<number>(0);

    // ====================== INSERTING PAGINATION =====================
    // Tracks which page the user is currently looking at and decide how many items to be displayed per page
    const [currentPage, setCurrentPage] = useState<number>(1);
    const itemsPerPage = 8;
    // Math.ceil() a JS built in function to round off to the next whole number, say:  (9/8) = 1.125 ~ 2 Pages needed
    const totalPages = Math.ceil(totalItems / itemsPerPage);

    // ====================== TOGGLE BUTTON STATE ======================
    const [currentView, setCurrentView] = useState<ViewMode>('table');

    // -------------- DISPLAY TASKS FUNCTIONS -------------- 
    const displayTasks = async (isNewSearch = false) => {
        const token = localStorage.getItem("token");
        if(!token){ 
            navigate('/Login');
            return;
        }
        // 1. If it's a new search, we need to request page 1
        const targetPage = isNewSearch ? 1 : currentPage;
        
        if (isNewSearch) {
            setCurrentPage(1); 
        }
        try{
            const response = await api.get('/getTasks',{
                params: {
                    page: targetPage,
                    pageSize: itemsPerPage,
                    search: searchVal
                }
            });
            const data = response.data;
            
            // 2. Map backend response to your state (using the new dictionary format)
            setDisplayTask(data.tasks);
            // 3. Store total items in state to calculate your pagination pages dynamically
            setTotalItems(data.total_tasks); 
        } catch (error) {
            console.error("Error fetching tasks:", error);
        }
    }
    // -------------- CALENDAR TASKS DISPLAY -----------
    const displayCalendarTasks = async (currentMonth: number, currentYear: number) => {
        const token = localStorage.getItem("token");
        if(!token){ 
            navigate('/Login');
            return;
        }

        try{
            const response = await api.get('/getCalendarTasks', {
                params: {
                    month: currentMonth,
                    year: currentYear
                }
            });
            const data = response.data;
            setCalendarTask(data.tasks)

        } catch (error) {
            console.error("Error fetching tasks:", error);
        }
    }
    useEffect(() => {
        if(currentView === 'calendar'){
            displayCalendarTasks(currentMonth, currentYear)
        }
        displayTasks(false);     //displating the tasks on first render

    }, [currentPage, currentMonth, currentYear, currentView]);

    // ----------------- hanling the modal elements ------------------
    const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const name = event.target.name;
        const value = event.target.value;
        setTaskData({...TaskData, //making a copy of the prev data
            [name]: value
        })
    }
    // =============== NEW TASK ADDITION OR EDIT FUNCTIONS ==================
    const handleSubmit = async (event: any) => {
        if(event &&typeof event.preventDefault === "function"){
            event.preventDefault();
        }
        try {
            console.log("Sending to backend:", {
                name: activeUser?.name,
                email: activeUser?.email,
                title: TaskData.title,
                description: TaskData.description,
                start_date: TaskData.startDate,
                end_date: TaskData.endDate
            });
            // First checking if it is a new task or a one being edited
            if(editingTask){
                const response = await api.put('/updateTask',
                {
                    name: activeUser?.name,
                    email: activeUser?.email,
                    title: TaskData.title,
                    description: TaskData.description,
                    start_date: new Date(TaskData.startDate).toISOString(), // Formats properly for Python
                    end_date: new Date(TaskData.endDate).toISOString()
                },   
                {
                    params: {
                        task_title: editingTask.task_title
                    }
                });
                const data = response.data;
                // handling the response from the backend
                console.log( "Task Updated: ", data);
                setOpen(false);
                displayTasks();
            }
            else{
                // send the signed in data to the fastAPI backend 
                const response = await api.post('/taskmanager', {
                    name: activeUser?.name,
                    email: activeUser?.email,
                    title: TaskData.title,
                    description: TaskData.description,
                    // Formats properly for Python backend
                    start_date: new Date(TaskData.startDate).toISOString(), 
                    end_date: new Date(TaskData.endDate).toISOString()
                });
                const data = response.data;
                
                // handling the response from the backend
                
                console.log("Task Added Successfully: ", data);
                setOpen(false);
                displayTasks();
            }
            // Success handling 
            setTaskData({
                title: "",
                description: "",
                startDate: "",
                endDate: ""
            })
        } catch (error) {
            console.error("Backend connection error:", error);
        }
    }

    // ========================== SHARED TASK FUNCTIONS =========================
    const handleShareChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const name = event.target.name;
        const value = event.target.value;
        setSharedTaskData({...sharedTaskData, //making a copy of the prev data
            [name]: value
        })
    }
    // ----------------- ADDING NEW EMAIL ------------
    const addNewEmail = () => {
        setSharedTaskData({
            ...sharedTaskData, //saving the previously entered data 
            memberEmails: [...sharedTaskData.memberEmails, ""] //this apparently adds a new field
        });
    }
    const handleEmailChange = (index: number, value: string) => {
        const updatedEmails = [...sharedTaskData.memberEmails];
        updatedEmails[index] = value; // Target specific email input field
        setSharedTaskData({
            ...sharedTaskData,
            memberEmails: updatedEmails
        });
    }
    // ----------------- SUBMITING -------------
    const handleShareSubmit = async (event: any) => {
        if(event && typeof event.preventDefault === "function"){
            event.preventDefault();
        }
        try{
            const payload = {
                name: activeUser?.name,
                title: sharedTaskData.title,
                description: sharedTaskData.description,
                start_date: new Date(sharedTaskData.startDate).toISOString(), 
                end_date: new Date(sharedTaskData.endDate).toISOString(),
                member_emails: sharedTaskData.memberEmails
            }
            console.log("TO BACKEND: ", payload)
            const response = await api.post('/shareTask', payload);

            const data = response.data;
            console.log("Shared Task Added: ", data);
            setSharedOpen(false);
            displayTasks();

            setSharedTaskData({
                title: "",
                description: "",
                startDate: "",
                endDate: "",
                memberEmails: [""]
            })
        }
        catch(error: any){
            console.log("Backend connection error: ", error);
            const errorMessage = error.response.data.detail || "Failed to share task. Please check the email addresses.";
            console.log(errorMessage);
        }

    }
    //  ----------------- DELETE BUTTON FUNCTIONALITY ----------------- 
    const deleteTask = async (task_title: string) => {
        // Dleting on the based on the logged in user email and the task title to avoide any confusion
        try{
            const response = await api.delete('/deleteTask',{
                params: {
                    task_title: task_title,
                }
            });
            const result = response.data
            console.log(result.message)
            alert("Task deleted successfully.");

            setDisplayTask((prevTasks) => prevTasks.filter((t) => t.task_title !== task_title) )
        }
        catch (error) {
            console.error("Error fetching tasks:", error);
            alert("Failed to delete task. Please try again.");
        }
    }
    // -------------- SEARCH DEBOUNCE EFFECT ------------------
    useEffect(() => {
        const delayDebounce = setTimeout(() => {
            displayTasks(true);
        }, 200)
        return () => clearTimeout(delayDebounce); 
    }, [searchVal])


    // Convert your task array into the format FullCalendar needs.
    const calendarEvents = calendarTask.map((task) => ({
    id: String(task.id), // Enforce string type for FullCalendar
    title: task.task_title,
    start: task.starts_at,
    end: task.ends_at, 
    extendedProps: {
        description: task.task_description,
        createdAt: task.created_at,
        originalTask: task,
    },
    }));
    
    return(
    <Sheet sx={{bgcolor: '#FFFFFF'}}>
        {/* ----------------- HEADER -----------------  */}
        <Box
        sx={{
            display: "flex",
            flexDirection: "column",           
            px: 2,
            py: 1,
            }}>
                {/* ------- Header part 1 */}
            <Box sx={{display: "flex", 
                flexDirection: 'row',
                alignContent: "center",
                justifyContent: "space-between",
                p: 0.5,
            }}>
                <Typography level="h2" textColor="black"
                startDecorator={<AssignmentTurnedIn />}
                >Your Personal Task Manager</Typography>
                <ProfileDropdown />
            </Box>
                {/* ------- Header part 2 */}
            <Box sx={{display: "flex", 
                // bgcolor: 'lightblue',
                flexDirection: 'column',
                gap: 1,
                }}>
                
                <Box sx={{display: "flex", 
                    // bgcolor: 'yellowgreen',
                    flexDirection: 'row',
                    alignContent: "center",
                    justifyContent: "right",
                    p: 0.5,
                    gap: 1,}}>
                    <FormControl id="search-input">
                    <Input
                        startDecorator={<SearchIcon />}
                        sx={{
                            bgcolor: "#f1eeee",
                            color: "black",
                            boxShadow: 'none',
                        }}
                        placeholder="Search your tasks"
                        type="search"
                        value={searchVal}
                        onChange={(event) => {
                            const newValue = event.target.value;
                            setSearchVal(newValue);
                            
                            // Note: Right now this calls the API on every keystroke. 
                        }}
                    />
                    </FormControl>
                    <Button
                        onClick={() => setOpen(true)}
                        size="md"
                        variant="solid"
                        startDecorator={<AddIcon />}
                        sx={{
                            bgcolor: "#5C4A3E", '&:hover':{bgcolor: "#6c5749" ,}
                        }}
                    > 
                    Add Task
                    </Button>
                    {/* the modal that will open when user needs to add a new task */}
                    <Modal open={open} onClose={() => setOpen(false)}>
                        <ModalDialog layout="center"
                        sx={{
                            backgroundColor: '#f5f0ea',
                        }}>
                            <ModalClose variant="plain" sx={{ m: 1, 
                                '&:hover':{bgcolor: "#f3f3f3"},
                                // bgcolor: 'red',
                            }} />    {/*This wil automatically put on the cloe button operation for the modal*/}
                                <Typography level="h4" >Add New Task </Typography>

                                <form onSubmit={handleSubmit}>
                                    <FormControl required>
                                    <FormLabel sx={{mt: 2, color: '#37271b', }}>Title</FormLabel>
                                    <Input sx={{
                                        bgcolor: "white",
                                        color: "black",
                                        border: "none",
                                        width: 300,
                                        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                                    }}
                                        type="text"
                                        placeholder="Enter task title"
                                        name="title"
                                        value={TaskData.title}
                                        onChange={handleChange}
                                    />
                                    </FormControl>

                                    <FormControl required>
                                    <FormLabel sx={{mt: 2, color: '#37271b', }}>Description</FormLabel>
                                    <Textarea minRows={2} sx={{
                                        bgcolor: "white",
                                        color: "black",
                                        border: "none",
                                        width: 300,
                                        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                                    }}
                                        placeholder="Task Description"
                                        name="description"
                                        value={TaskData.description}
                                        onChange={handleChange}
                                    />
                                    </FormControl>

                                    <FormControl required>
                                    <FormLabel sx={{mt: 2, color: '#37271b', }}>Start Date</FormLabel>
                                    <Input sx={{
                                        bgcolor: "white",
                                        color: "black",
                                        border: "none",
                                        width: 300,
                                        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                                    }}
                                        type="date"
                                        name="startDate"
                                        value={TaskData.startDate}
                                        onChange={handleChange}
                                    />
                                </FormControl>

                                <FormControl required>
                                    <FormLabel sx={{mt: 2, color: '#37271b', }}>End Date</FormLabel>
                                    <Input sx={{
                                        bgcolor: "white",
                                        color: "black",
                                        border: "none",
                                        width: 300,
                                        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                                    }}
                                        type="date"
                                        name="endDate"
                                        value={TaskData.endDate}
                                        onChange={handleChange}
                                    />
                                </FormControl>

                                <Button
                                type="submit"
                                    color="primary"
                                    size="md"
                                    variant="solid"
                                    sx={{justifyContent: "center", my: 3,
                                        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.2)',
                                        bgcolor: "#5C4A3E", '&:hover':{bgcolor: "#6c5749" ,}
                                    }}
                                > 
                                Save Chages
                                </Button>
                                </form>
                            </ModalDialog>
                    </Modal>
{/* ====================================================================================================================== */}
{/* ====================================================================================================================== */}
                    <Button
                        onClick={() => setSharedOpen(true)}
                        size="md"
                        variant="solid"
                        startDecorator={<PeopleAltIcon />}
                        sx={{
                            bgcolor: "#5C4A3E", '&:hover':{bgcolor: "#6c5749" ,}
                        }}
                    > 
                    Add Shared Task
                    </Button>
                    <Modal open={sharedOpen} onClose={() => setSharedOpen(false)}>
                        <ModalDialog layout="center"
                        sx={{
                            maxHeight: 450,
                            overflowY: 'auto',
                            backgroundColor: '#f5f0ea',
                        }}>
                            <ModalClose variant="plain" sx={{ m: 1, 
                                '&:hover':{bgcolor: "#f3f3f3"},
                                // bgcolor: 'red',
                            }} />    {/*This wil automatically put on the cloe button operation for the modal*/}
                                <Typography level="h4" >Add Shared Task </Typography>

                                <form onSubmit={handleShareSubmit}
                                style={{width: 350}}>
                                    <FormControl required>
                                    <FormLabel sx={{mt: 2, color: '#37271b', }}>Title</FormLabel>
                                    <Input sx={{
                                        bgcolor: "white",
                                        color: "black",
                                        border: "none",
                                        width: 350,
                                        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                                    }}
                                        type="text"
                                        placeholder="Enter task title"
                                        name="title"
                                        value={sharedTaskData.title}
                                        onChange={handleShareChange}
                                    />
                                    </FormControl>

                                    <FormControl required>
                                    <FormLabel sx={{mt: 2, color: '#37271b', }}>Description</FormLabel>
                                    <Textarea minRows={2} sx={{
                                        bgcolor: "white",
                                        color: "black",
                                        border: "none",
                                        width: 350,
                                        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                                    }}
                                        placeholder="Task Description"
                                        name="description"
                                        value={sharedTaskData.description}
                                        onChange={handleShareChange}
                                    />
                                    </FormControl>

                                    <FormControl required>
                                    <FormLabel sx={{mt: 2, color: '#37271b', }}>Start Date</FormLabel>
                                    <Input sx={{
                                        bgcolor: "white",
                                        color: "black",
                                        border: "none",
                                        width: 350,
                                        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                                    }}
                                        type="date"
                                        name="startDate"
                                        value={sharedTaskData.startDate}
                                        onChange={handleShareChange}
                                    />
                                </FormControl>

                                <FormControl required>
                                    <FormLabel sx={{mt: 2, color: '#37271b', }}>End Date</FormLabel>
                                    <Input sx={{
                                        bgcolor: "white",
                                        color: "black",
                                        border: "none",
                                        width: 350,
                                        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                                    }}
                                        type="date"
                                        name="endDate"
                                        value={sharedTaskData.endDate}
                                        onChange={handleShareChange}
                                    />
                                </FormControl>

                                {/* Render dynamic email inputs */}
                                {sharedTaskData.memberEmails.map((email, index) => (
                                    <FormControl key={index} required>
                                        <FormLabel sx={{ mt: 2, color: '#37271b' }}>Member {index + 1}</FormLabel>
                                        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                                            <Input 
                                                sx={{
                                                    bgcolor: "white",
                                                    color: "black",
                                                    border: "none",
                                                    width: index > 0 ? "300px" : "350px",
                                                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                                                }}
                                                type="email"
                                                placeholder="Member email"
                                                value={email}
                                                onChange={(e) => handleEmailChange(index, e.target.value)}
                                            />
                                            {index > 0 && (
                                                <Button 
                                                    type="button" 
                                                    color="danger" 
                                                    variant="soft"
                                                    onClick={() => {
                                                        const filtered = sharedTaskData.memberEmails.filter((_, i) => i !== index);
                                                        setSharedTaskData({ ...sharedTaskData, memberEmails: filtered });
                                                    }}
                                                >
                                                    ✕
                                                </Button>
                                            )}
                                        </Box>
                                    </FormControl>
                                ))}
                                
                                <Button
                                    type="button"
                                    onClick={addNewEmail}
                                    color="primary"
                                    size="md"
                                    variant="solid"
                                    sx={{justifyContent: "center", my: 3,
                                        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.2)',
                                        mr: 2,
                                        bgcolor: "#5C4A3E", '&:hover':{bgcolor: "#6c5749" ,}
                                    }}
                                > 
                                Add member
                                </Button>

                                <Button
                                type="submit"
                                    color="primary"
                                    size="md"
                                    variant="solid"
                                    sx={{justifyContent: "center", my: 3,
                                        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.2)',
                                        bgcolor: "#5C4A3E", '&:hover':{bgcolor: "#6c5749" ,}
                                    }}
                                > 
                                Save Chages
                                </Button>
                                </form>
                            </ModalDialog>
                    </Modal>
{/* ======================================================================================================================= */}
{/* ======================================================================================================================= */}
                </Box>

                <Box sx={{display: "flex",
                    // bgcolor: 'lightgreen',
                    flexDirection: 'row',
                    alignContent: "center",
                    justifyContent: "right",
                    p: 0.5,
                    gap: 5,}}>
                    {/* Adding the toggle button */}
                    <ToggleButton
                    // adding the props as defined by the FC
                    currentView={currentView} onViewChange={setCurrentView}
                    />
                </Box>
            </Box>
            
        </Box>
        {/* Conitional Rendering, Table or calendar Mode */}
        {currentView === 'table' ? (
        // ----------------- TABLE STRUCTURE -----------------  */}
        <Box>
            <Box
            sx={{ 
                minHeight: '720px', 
                p: 0, 
                border: 'solid 1px #37271b',
                // bgcolor: "#d7da96",
                borderRadius: '12px' 
            }}
            >
            <Typography 
                level="h3" 
                textAlign="center" 
                sx={{ 
                py: 2, 
                color: '#37271b', 
                fontWeight: 600, 
                letterSpacing: '0.5px',
                }}
            > 
                {activeUser?.name}'s Pending Tasks
            </Typography>
            <Table
                color="neutral"
                size="md"
                variant="plain"
                sx={{
                tableLayout: 'fixed',
                width: '100%',
                bgcolor: '#FFFFFF',
                borderRadius: '12px',
                overflow: 'hidden',
                boxShadow: '0 2px 10px rgba(74, 53, 37, 0.05)',
                '& th': {
                    bgcolor: '#4A3525', // Warm Espresso header
                    color: '#FFFFFF',
                    fontWeight: 500,
                    fontSize: '0.875rem',
                    letterSpacing: '0.5px',
                    borderBottom: 'none',
                    py: 1.5,
                    width: '17%',
                },
                '& td': {
                    borderColor: '#EFECE6', // Soft divider lines
                    color: '#5C4A3E',
                    fontSize: '0.875rem',
                    py: 2,
                },
                '& tbody tr': {
                    transition: 'background-color 0.2s ease',
                    '&:hover': {
                    bgcolor: '#f4f7b1',
                    },
                },
                }}
            >
                <thead>
                <tr>
                    <th style={{paddingLeft: 40,}}>Title</th>
                    <th>Description</th>
                    <th>Starts At</th>
                    <th>Ends At</th>
                    <th>Created At</th>
                    <th>Actions</th>
                </tr>
                </thead>
                <tbody>
                {displayTask.length > 0 ? (
                    displayTask.map((taskItem) => (
                    <tr key={taskItem.id}>
                        <td style={{ fontWeight: 600, color: '#3A291D', paddingLeft: 40 }}>
                        {taskItem.task_title}
                        </td>
                        <td>{taskItem.task_description}</td>
                        <td>{taskItem.starts_at}</td>
                        <td>{taskItem.ends_at}</td>
                        <td>{taskItem.created_at}</td>
                        <td>
                        <Box sx={{ display: 'flex', justifyContent: 'left', gap: 1 }}>
                            {/* EDIT BUTTON */}
                            <IconButton
                            size="sm"
                            onClick={() => {
                                setEditingTask(taskItem);
                                setTaskData({
                                title: taskItem.task_title,
                                description: taskItem.task_description,
                                startDate: taskItem.starts_at,
                                endDate: taskItem.ends_at,
                                });
                                setOpen(true);
                            }}
                            sx={{
                                color: '#8C6D58',
                                '&:hover': { 
                                bgcolor: '#f4f7b1', 
                                color: '#4A3525' 
                                },
                            }}
                            >
                            <EditIcon fontSize="small" />
                            </IconButton>
                            {/* DELETE BUTTON */}
                            <IconButton
                            size="sm"
                            onClick={() => deleteTask(taskItem.task_title)}
                            sx={{
                                color: '#A0402C',
                                '&:hover': { 
                                bgcolor: '#f4f7b1', 
                                color: '#7A2210' 
                                },
                            }}
                            >
                            <DeleteIcon fontSize="small" />
                            </IconButton>
                        </Box>
                        </td>
                    </tr>
                    ))
                ) : (
                    <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '32px 0', color: '#8C6D58' }}>
                        No tasks found. Add your first task!
                    </td>
                    </tr>
                )}
                </tbody>
            </Table>
            </Box>
            {/* -------------------TABLE FOOTER PAGINATION -------------- */}
            <Box
                component="footer"
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    p: 1.5,
                    mb: 3,
                    bgcolor: '#4A3525',
                    color: '#FFFFFF',
                    borderBottomRightRadius: 8,
                    borderBottomLeftRadius: 8,
                }}
                >
                {/* Left: Showing X-Y of Z tasks */}
                {/* Ternary operator that says - "If there is  tasks, display 0 tasks, otherwise calculate and display the start and end
                index of the tasks displayed on the page" */}
                {/* {Math.min(x, y)} --- it displays the minimum number out of two given, incase the items to 
                be displayed on the last page is less than the setItems (say 4 but needs to be 8) hence it will display 4 and not 8*/}
                <Typography level="body-sm" textColor="text.secondary"sx={{color: '#ffffff'}}>
                    Showing {totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}&#8208;
                    {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} tasks
                </Typography>

                {/* Right: Page Navigation Controls */}
                {/* Right n left arrow buttons */}
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                    <IconButton
                    size="sm"
                    variant="plain"
                    color="neutral"
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    sx={{
                    color: '#FFFFFF',
                    '&:hover': {
                        bgcolor: '#5C4A3E',
                        color: '#FFFFFF'
                    },
                    }}
                    >
                    {/* disabling te left arrow if the page is already at 1*/}
                    <KeyboardArrowLeft />
                    </IconButton>
                    {/* Dynamically generated page buttons for the page numbers */}
                    {Array.from({ length: totalPages }, (_, index) => {
                    const pageNumber = index + 1;
                    const isActive = currentPage === pageNumber;
                    return (
                        <Button
                        key={pageNumber}
                        size="sm"
                        variant={currentPage === pageNumber ? 'soft' : 'plain'}
                        color={currentPage === pageNumber ? 'danger' : 'neutral'}
                        onClick={() => setCurrentPage(pageNumber)}
                        sx={{
                            bgcolor: isActive ? '#FFFFFF' : 'transparent',
                            color: isActive ? '#5C4A3E' : '#FFFFFF',
                            '&:hover': {
                                bgcolor: isActive ? '#FFFFFF' : '#5C4A3E',
                                color: isActive ? '' : '#FFFFFF'
                            }
                        }}
                        >
                        {pageNumber}
                        </Button>
                    );
                    })}
                    <IconButton
                    size="sm"
                    variant="plain"
                    color="neutral"
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages || totalPages === 0}
                    sx={{
                        color: '#FFFFFF', 
                        '&:hover': {
                            bgcolor: '#5C4A3E',
                            color: '#FFFFFF'
                        }
                    }}
                    >
                    <KeyboardArrowRight />
                    </IconButton>
                </Box>
            </Box>
        </Box>
        ): (
        // ------------------------ CALENDAR VIEW -----------------------
        <TaskCalendar
        events={calendarEvents}
        onDeleteTask={(taskFromCalendar: any) => {
            console.log("taskTitle: ", taskFromCalendar)
            deleteTask(taskFromCalendar);
        }}
        onEditTask={(taskFromCalendar) => {
            setEditingTask(taskFromCalendar);
            setTaskData({
            title: taskFromCalendar.task_title,
            description: taskFromCalendar.task_description,
            startDate: taskFromCalendar.starts_at,
            endDate: taskFromCalendar.ends_at,
            });
            setOpen(true)
        }}
        onMonthChange={(newMonth, newYear) => {
            setCurrentMonth(newMonth)
            setCurrentYear(newYear)
            console.log(newMonth, newYear)
        }}
        />
        )}
    </Sheet>
    )
}
export default TodoList