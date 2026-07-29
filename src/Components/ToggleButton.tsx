import { CalendarMonth, TableChart } from "@mui/icons-material";
import { Box, Button, ToggleButtonGroup } from "@mui/joy";

// ------------ deciding only two modes for the View 'type' --------- it prevents typos
type ViewMode = "table" | "calendar"

interface ViewModeModal{
    currentView: ViewMode;
    onViewChange: (view: ViewMode) => void;
}

const ToggleButton: React.FC<ViewModeModal> = ({currentView, onViewChange}) => {

    // const isActive = "table" || "calendar" ;
    return (
        <Box>
            <ToggleButtonGroup
            value={currentView}
            onChange={(_event, newValue) => {
                if (newValue !== null){
                    onViewChange(newValue as ViewMode)
                }
            }}
            variant="plain"
            // color="primary"
            size="sm" 
            sx={{
                // border: 'solid 2px #8C6D58', 
                '& > button[aria-pressed="true"]': {
                    // when active
                    bgcolor: '#4A3525',
                    color: '#ffffff',
                    borderColor: '#4A3525',
                },
                '& > button[aria-pressed="false"]': {
                    bgcolor: '#ffffff',
                    color: '#4A3525',
                    borderColor: '#4A3525',
                    transition: 'background-color 0.2s ease',
                    '&:hover': {
                        bgcolor: '#8C6D58',
                        color: '#FFFFFF'
                    }
                }
            }}
            >
                <Button value="table" startDecorator={<TableChart />} >Table</Button>
                <Button value="calendar" startDecorator={<CalendarMonth />} >Calendar</Button>
            </ToggleButtonGroup>
        </Box>
    )
}

export {type ViewMode, type ViewModeModal, ToggleButton}