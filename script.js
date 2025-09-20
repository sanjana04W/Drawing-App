(function(){
const canvas = document.getElementById('drawCanvas');
const colorPicker = document.getElementById('colorPicker');
const brushSize = document.getElementById('brushSize');
const clearBtn = document.getElementById('clearBtn');
const eraserBtn = document.getElementById('eraserBtn');
const downloadBtn = document.getElementById('downloadBtn');

let ctx = canvas.getContext('2d');
let drawing = false;
let last = { x:0, y:0 };
let isEraser = false;

// Resize canvas to container size and handle DPR for crisp lines
function resizeCanvas(){
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  canvas.style.width = rect.width + 'px';
  canvas.style.height = rect.height + 'px';
  ctx = canvas.getContext('2d');
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.scale(dpr, dpr);
  // restore background if needed (transparent default)
  // To start with white background:
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0,0,rect.width, rect.height);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function pointerPos(e){
  if (e.touches && e.touches.length) {
    return { x: e.touches[0].clientX - canvas.getBoundingClientRect().left, y: e.touches[0].clientY - canvas.getBoundingClientRect().top };
  } else {
    return { x: e.clientX - canvas.getBoundingClientRect().left, y: e.clientY - canvas.getBoundingClientRect().top };
  }
}

function startDraw(e){
  e.preventDefault();
  drawing = true;
  last = pointerPos(e);
}

function stopDraw(e){
  e.preventDefault();
  drawing = false;
}

function draw(e){
  if (!drawing) return;
  const pos = pointerPos(e);
  const size = parseInt(brushSize.value, 10);
  ctx.lineWidth = size;
  if (isEraser) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.strokeStyle = 'rgba(0,0,0,1)';
  } else {
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = colorPicker.value;
  }
  ctx.beginPath();
  ctx.moveTo(last.x, last.y);
  ctx.lineTo(pos.x, pos.y);
  ctx.stroke();
  last = pos;
}

// Mouse events
canvas.addEventListener('mousedown', startDraw);
canvas.addEventListener('mousemove', draw);
canvas.addEventListener('mouseup', stopDraw);
canvas.addEventListener('mouseout', stopDraw);

// Touch events
canvas.addEventListener('touchstart', startDraw, {passive:false});
canvas.addEventListener('touchmove', draw, {passive:false});
canvas.addEventListener('touchend', stopDraw);

// Toolbar
clearBtn.addEventListener('click', ()=>{
  const rect = canvas.getBoundingClientRect();
  ctx.clearRect(0,0,rect.width, rect.height);
  // fill white background again
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0,0,rect.width, rect.height);
});

eraserBtn.addEventListener('click', ()=>{
  isEraser = !isEraser;
  eraserBtn.style.background = isEraser ? '#fca5a5' : '#fff';
  eraserBtn.textContent = isEraser ? '🧽 Erasing' : '🧽 Eraser';
});

downloadBtn.addEventListener('click', ()=>{
  const link = document.createElement('a');
  // Create a temporary canvas with proper size (css pixels)
  const rect = canvas.getBoundingClientRect();
  const tmp = document.createElement('canvas');
  tmp.width = rect.width;
  tmp.height = rect.height;
  const tctx = tmp.getContext('2d');
  // draw the current canvas content onto tmp at 1:1
  // To handle DPR scaling, draw the image from original canvas as image
  tctx.drawImage(canvas, 0, 0, rect.width, rect.height);
  link.href = tmp.toDataURL('image/png');
  link.download = 'drawing.png';
  link.click();
});

// Prevent scrolling while touching canvas on mobile
document.body.addEventListener('touchstart', function(e){
  if (e.target === canvas) e.preventDefault();
}, {passive:false});

})();