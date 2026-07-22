import React, { useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from "@mui/icons-material/Edit";
import interactionPlugin from '@fullcalendar/interaction';
import { Sheet, Modal, ModalDialog, Typography, Button, Stack, Box } from '@mui/joy';
import { type DisplayTaskModel } from './InterfaceModels';

// Defines the exact structure the FullCalendar requires for an event
// the FullCalendar will look for values with the name {title, start, description ...} while the values sent by our backend 
// are defined differently.........for this to match with our backend sent data-- line34
export interface CalendarEventItem {
    id: string; // FullCalendar explicitly expects a string ID
    title: string;
    start: string;
    end: string;
    extendedProps: {
        description?: string;
        createdAt?: string;
        originalTask: any; // Holds reference back to raw data
    };
}

// Props (inputs) expected by the TaskCalendar Component from the parent (TaskManager)
interface TaskCalendarProps {
    events: CalendarEventItem[];
    onDeleteTask: (task_title: string) => Promise<void> | void;
    onEditTask: (task: any) => Promise<void> | void;
}
// ??????????????????????
export const TaskCalendar: React.FC<TaskCalendarProps> = ({events, onDeleteTask, onEditTask }) => {
    // line13-- we'll here take DisplayTaskModel as the type for the selected task
    const [selectedTask, setSelectedTask] = useState<DisplayTaskModel | null>(null);

    // 4. Extract original task on event click
    const handleEventClick = (info: any) => {
        const task = info.event.extendedProps.originalTask as DisplayTaskModel;
        setSelectedTask(task);
    };

    return (
        <Sheet
        variant="outlined"
        sx={{
            p: 2,
            borderRadius: 'md',
            boxShadow: 'sm',
            backgroundColor: 'background.surface',
        }}
        >
            {/* We don't have to create the whole calendar layout ourself, the built-in library "FullCalendar"
            does it all for us 🤭. the calendar structure get created on its all. */}
            <FullCalendar
                plugins={[dayGridPlugin, interactionPlugin]}
                initialView="dayGridMonth"
                headerToolbar={{
                left: 'prev next today',
                center: 'title',
                right: '',
                }}
                events={events}
                eventClick={handleEventClick}
                height="75vh"
            />
            {/* Detail Modal */}
            <Modal open={!!selectedTask} onClose={() => setSelectedTask(null)}>
                <ModalDialog variant="outlined" size="md">
                {selectedTask && (
                    <Box>
                        {/* Modal displayed for the Task when a user clicks on the task name */}
                        <Typography level="h4">{selectedTask.task_title}</Typography>
                        <Typography level="body-md">
                            {selectedTask.task_description}
                        </Typography>
                        <Typography level="body-sm" color="neutral">
                            {selectedTask.starts_at} — {selectedTask.ends_at}
                        </Typography>

                        <Stack direction="row" spacing={1} justifyContent="flex-end" sx={{ mt: 2 }}>
                            <Button
                            variant="outlined"
                            color="danger"
                            onClick={() => {
                                onDeleteTask(String(selectedTask.id));
                                setSelectedTask(null);
                            }}
                            >
                            <DeleteIcon />
                            </Button>
                            <Button
                            variant="solid"
                            color="primary"
                            onClick={() => {
                                onEditTask(selectedTask);
                                setSelectedTask(null);
                            }}
                            >
                            <EditIcon />
                            </Button>
                        </Stack>
                    </Box>
                )}
                </ModalDialog>
            </Modal>
        </Sheet>
    );
};