const drawingActions = [];

function addAction(action) {
  drawingActions.push(action);
}

function clearCanvas() {
  drawingActions.length = 0;
}

function undoAction() {
  drawingActions.pop();
}

function getAllActions() {
  return drawingActions;
}

module.exports = { addAction, clearCanvas, undoAction, getAllActions };
