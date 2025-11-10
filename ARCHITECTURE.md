Here explains the architectural design and internal workflow of the Real-time collaborative Drawing Canvas Project
It describes the system that handles real-time drawing events, synchronization and other actions


# Data Flow Diagram
User Canvas Action -> Socket.io Client -> Socket.IO Server -> Broadcast to All Clients -> Canvas Updated in Real Time

## Flow of Events
1. User Draw on Canvas - The frontend captures the drawing coordinates and color information. A `draw-line` event is sent from the client to the server using WebSockets
2. Server receives the Event - The Socket.IO server listens for `draw-line` events. The server broadcasts this event to all other connected clients.
3. Other clients receive the Event - Each connected client updates its local canvas by drawing the new stroke.
4. New user joins - When a new user connects, the server sends all previously saved actions (`load-canvas`) so that the user sees the complete drawing. 



#  WebSocket Protocol

|    Event Name   |         Direction              |                Payload                     |                  Description             |
|-----------------|--------------------------------|--------------------------------------------|------------------------------------------|
| `draw-line`     | client → server → all          | {x0, y0, x1, y1, color, lineWidth}         | Sends drawing stroke data to all clients |
| `clear-canvas`  | client → server → all          |                                            | Clears the entire canvas for everyone    |
| `undo-action`   | client → server → all          |                                            | Removes the last stroke from the canvas  |
| `redo-action`   | client → server → all          | {action}                                   | Reapplies a previously undone stroke     |
| `cursor-move`   | client → server → all          | {id, x, y, color}                          | Shows live cursor movement of each user  |
| `user-list`     | server → all                   | {id, name, color}                          | Sends the list of all active users       |
| `user-left`     | server → all                   | {id}                                       | Removes disconnected user from the list  |
| `load-canvas`   | server → client                | actions[]                                  | Sends existing drawings to new user      |

# Undo/Redo Strategy

1. Each client maintains two stacks:
   - actions[] - stores all drawing actions.
   - undone[] - stores undone actions.

2. Undo Operation
   - The last action from actions[] is removed and added to undone[].
   - A global undo-action event is emitted to synchronize all users.

3. Redo Operation
   - The last action from undone[] is moved back to actions[].
   - A global redo-action event re-applies the stroke for all clients.

4. New User Joins
   - The server sends all stored actions to new users so their canvas matches everyone else’s.

5. Server State
   - The server also stores all actions in-memory for consistent global undo/redo operations.

#  Performance Decisions

1. Incremental Rendering
   - Only draws new strokes instead of redrawing the entire canvas each time.
   - Uses ctx.lineTo() for smooth line rendering.

2. Optimized Data Transmission
   - Sends only coordinates, color, and stroke width (no images or heavy data).
   - Reduces network latency.

3. In-Memory State Storage
   - Stores all drawing actions as JSON objects.
   - Allows instant replay when a new user connects.

4. Cursor Layer
   - Uses a transparent overlay canvas for drawing user cursors.
   - Prevents unnecessary main canvas updates.

5. Efficient Undo/Redo
   - Redraws only when needed (on undo or clear), not on every mouse move.

# Conflict Resolution

1. Simultaneous Drawing
   - If multiple users draw at the same time, their actions are processed in the order received by the server.

2. Consistency Rule
   - The system follows that the latest stroke appears on top.

3. Undo/Redo Consistency
   - Undo/Redo operations affect the same global action list, ensuring all clients stay synchronized.

4. No Locks or Delays
   - The app avoids complex concurrency control, focusing on speed and responsiveness.






    
