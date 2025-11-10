# Real-Time Collaborative Drawing Canvas:-

A multi-user drawing application where multiple people can draw simultaneously on the same canvas with real-time synchronization.

# Features:-
1. Drawing Tools:- Brush, eraser, color-picker, and Adjustable Brush size.
2. UNDO/REDO:- Global UNDO and REDO actions, which are broadcast to all users.
3. User Management:- Shows all online users, and the user's cursor is indicated by a different color.
4. Real-Time Sync:- Every stroke, erase something, or clear operation that are updated instantly to all Users.
5. Persistent Canvas:- New users see the existing drawing when they join

# Setup Instruction

## Requirements
- node.js
- npm

## Installations
1. git clone https://github.com/sayandey9123/collaborative-canvas.git
   cd collaborative-canvas

2. Install Dependencies:- npm install
3. Start the server:- npm start
4. Open in browser:- http://localhost:3000

# How to test multiple users
1. Run the app using npm start
2. Open the URL in the browser - http://localhost:3000
3. Open two or more tabs in the browser using the  same URL
4. Try the following actions-
  - Draw Something that instantly appears in all tabs
  - Change the brush color or size
  - Click on Undo/Redo that reflected in all tabs
  - Click on clear that clears the canvas for everyone
  - Notice that the users list and colored cursors are updating live

# Limitations
1. Canvas state is stored in-memory only; restarting the server clears it
2. Unod/ Redo works per stroke, not pixels
3. Touch events not yet supported, using a mouse-only interface
4. No authentication
5. Minor latency may appear with 10+ simultaneous users

# Time Spent on the Project
- Environment Setup - 1 hour
- Canvas and drawing tools - 4 hours
- Real-time Sync - 3 hours
- Undo/Redo action - 3 hours
- User management - 2 hours
- Styling and responsiveness - 1.5 hours
- Documentation and testing - 2 hours

## Tolat time - 17.5 hours(approx)



















