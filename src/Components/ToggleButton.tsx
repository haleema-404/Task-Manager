import { CalendarMonth, TableChart } from "@mui/icons-material";
import { Box, Button, ToggleButtonGroup } from "@mui/joy";

// ------------ deciding only two modes for the View 'type' --------- it prevents typos
type ViewMode = "table" | "calendar"

interface ViewModeModal{
    currentView: ViewMode;
    onViewChange: (view: ViewMode) => void;
}

const ToggleButton: React.FC<ViewModeModal> = ({currentView, onViewChange}) => {
    return (
        <Box>
            <ToggleButtonGroup
            value={currentView}
            onChange={(_event, newValue) => {
                if (newValue !== null){
                    onViewChange(newValue as ViewMode)
                }
            }}
            variant="outlined"
            size="sm" 
            >
                <Button value="table" startDecorator={<TableChart />} >Table</Button>
                <Button value="calendar" startDecorator={<CalendarMonth />} >Calendar</Button>
            </ToggleButtonGroup>
        </Box>
    )
}

export {type ViewMode, type ViewModeModal, ToggleButton}