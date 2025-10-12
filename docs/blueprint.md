# **App Name**: TimeKeeper

## Core Features:

- Attendance Marking: Allow users to mark their attendance as Present, Absent, Holiday, or provide a custom reason.
- Automated Timestamping: Automatically record timestamps when users mark themselves as 'Present' for Going In and Going Out.
- Conditional Formatting: Dynamically change the background color of attendance records based on time, following the specified logic (green, orange, red).
- Tabbed Interface: Organize attendance data into three tabs: Today’s Attendance, Current Month’s Attendance, and Complete Attendance Record.
- User Authentication: Implement a login feature to allow individual users to record and view only their own attendance.
- Google Sheets Sync: Automatically record all attendance data (user, date, time, status, reason) into a connected Google Sheet.
- Attendance insights and reports generation: Generate insights (using a LLM tool) on user attendance to present users with reports such as average in/out times for particular days, or summaries for each month.

## Style Guidelines:

- Primary color: A vibrant blue (#29ABE2) to represent reliability and focus. This color will be used for key interactive elements.
- Background color: A very light blue (#F0F8FF) will be used for the background to ensure readability and minimize distraction. The hue is derived from the primary color, and it is very desaturated to prevent it from overpowering the elements in the foreground.
- Accent color: A soft teal (#70DBD0), offering a refreshing contrast to the primary color, used for secondary actions and highlights. It is analogous to blue, but shifted towards green, and different enough in saturation to create a good contrast.
- Headline font: 'Space Grotesk' (sans-serif) for a modern, tech-oriented feel, ideal for headings.
- Body font: 'Inter' (sans-serif) is used for body text for its clean, readable design that ensures a comfortable reading experience.
- Use clean, line-based icons to represent attendance status and actions. Icons should be consistent in style and weight.
- Employ a clean, tabular layout for displaying attendance records, ensuring data is easily scannable and well-organized.
- Incorporate subtle transitions and animations when marking attendance or switching between tabs to provide a smooth user experience.