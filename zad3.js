(() => {
    const draw = document.getElementById('draw');
    const trail = draw.getContext('2d');
    const turtleCanvas = document.getElementById('turtle');
    const tc = turtleCanvas.getContext('2d');
  
    const nCompleteInput = document.getElementById('nComplete');
    const mBipInput = document.getElementById('mBip');
    const nBipInput = document.getElementById('nBip');
    const drawKnBtn = document.getElementById('drawKnBtn');
    const drawKmnBtn = document.getElementById('drawKmnBtn');
    const clearBtn = document.getElementById('clearBtn');
  
    class Turtle {
      constructor(x, y) {
        this.x = x;
        this.y = y;
        this.ang = 0;   
        this.pen = true;
        this.color = 'black';
      }
    }
  
    const T = new Turtle(draw.width / 2, draw.height / 2);
    const STEP_PX = 2;
    const STEP_DEG = 8;
  
    // setTimeout
    let currentAnimation = null;
  
    function stopCurrentAnimation() {
      if (currentAnimation !== null) {
        clearTimeout(currentAnimation);
        currentAnimation = null;
      }
    }
  
    function drawTurtle() {
      tc.clearRect(0, 0, turtleCanvas.width, turtleCanvas.height);
    }
  
    function stepForwardExact(d) {
      const steps = Math.ceil(Math.abs(d) / STEP_PX);
      const sign = Math.sign(d) || 1;
  
      for (let i = 0; i < steps; i++) {
        const a = T.ang * Math.PI / 180;
        const nx = T.x + sign * STEP_PX * Math.cos(a);
        const ny = T.y - sign * STEP_PX * Math.sin(a);
  
        if (T.pen) {
          trail.beginPath();
          trail.moveTo(T.x, T.y);
          trail.lineTo(nx, ny);
          trail.strokeStyle = T.color;
          trail.stroke();
        }
  
        T.x = nx;
        T.y = ny;
        drawTurtle();
      }
    }
  
    function stepTurnExact(a) {
      const steps = Math.ceil(Math.abs(a) / STEP_DEG);
      const sign = Math.sign(a) || 1;
  
      for (let i = 0; i < steps; i++) {
        T.ang = (T.ang + sign * STEP_DEG) % 360;
        drawTurtle();
      }
  
      T.ang = (T.ang + a - sign * STEP_DEG * steps) % 360;
      drawTurtle();
    }
  
    function penUp() { T.pen = false; }
    function penDown() { T.pen = true; }
  
    function home() {
      T.x = draw.width / 2;
      T.y = draw.height / 2;
      T.ang = 0;
      drawTurtle();
    }
  
    function clearCanvas() {
      trail.clearRect(0, 0, draw.width, draw.height);
      tc.clearRect(0, 0, turtleCanvas.width, turtleCanvas.height);
    }
  
    // przejście do punktu bez rysowania
    function moveTo(x, y) {
      penUp();
      const dx = x - T.x;
      const dy = y - T.y;
      const angleTo = Math.atan2(-dy, dx) * 180 / Math.PI; // -dy bo oś Y w dół na canvas
      const dist = Math.sqrt(dx * dx + dy * dy);
      stepTurnExact(angleTo - T.ang);
      stepForwardExact(dist);
    }
  
    // rysuje pojedynczą krawędź między dwoma punktami 
    function drawEdge(x1, y1, x2, y2) {
      moveTo(x1, y1);
      const dx = x2 - T.x;
      const dy = y2 - T.y;
      const angleTo = Math.atan2(-dy, dx) * 180 / Math.PI;
      const dist = Math.sqrt(dx * dx + dy * dy);
      stepTurnExact(angleTo - T.ang);
      penDown();
      stepForwardExact(dist);
      penUp();
    }
  
    // rysuje mały wierzchołek (kółko)
    function drawVertex(x, y, label) {
      const r = 4;
      trail.beginPath();
      trail.arc(x, y, r, 0, 2 * Math.PI);
      trail.fillStyle = 'black';
      trail.fill();

    }
  
    // K_n: graf pełny n-wierzchołkowy
    function drawCompleteGraph(n) {
      if (n <= 0) return;
  
      stopCurrentAnimation();
      clearCanvas();
      home();
  
      const centerX = draw.width / 2;
      const centerY = draw.height / 2;
      const radius = Math.min(draw.width, draw.height) * 0.35;
  
      const vertices = [];
      for (let i = 0; i < n; i++) {
        const angle = 2 * Math.PI * i / n - Math.PI / 2; // start od góry
        const x = centerX + radius * Math.cos(angle);
        const y = centerY + radius * Math.sin(angle);
        vertices.push({ x, y });
      }
  
      // lista wszystkich krawędzi (pary i<j)
      const edges = [];
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          edges.push({
            x1: vertices[i].x,
            y1: vertices[i].y,
            x2: vertices[j].x,
            y2: vertices[j].y
          });
        }
      }
  
      let idx = 0;
  
      function drawNextEdge() {
        if (idx >= edges.length) {
          for (let i = 0; i < n; i++) {
            drawVertex(vertices[i].x, vertices[i].y, 'v' + (i + 1));
          }
          currentAnimation = null;
          return;
        }
  
        const e = edges[idx++];
        drawEdge(e.x1, e.y1, e.x2, e.y2);
        currentAnimation = setTimeout(drawNextEdge, 90);
      }
  
      drawNextEdge();
    }
  
    //K_{m,n}: graf dwudzielny pełny, też krawędź po krawędzi
    function generateLineVertices(count, x) {
      const h = draw.height;
      const step = h / (count + 1);
      const arr = [];
      for (let i = 0; i < count; i++) {
        const y = step * (i + 1);
        arr.push({ x, y });
      }
      return arr;
    }
  
    function drawCompleteBipartite(m, n) {
      if (m <= 0 || n <= 0) return;
  
      stopCurrentAnimation();
      clearCanvas();
      home();
  
      const leftX = draw.width * 0.3;
      const rightX = draw.width * 0.7;
  
      const left = generateLineVertices(m, leftX);
      const right = generateLineVertices(n, rightX);
  
      // lista wszystkich krawędzi między każdą parą (a_i, b_j)
      const edges = [];
      for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) {
          edges.push({
            x1: left[i].x,
            y1: left[i].y,
            x2: right[j].x,
            y2: right[j].y
          });
        }
      }
  
      let idx = 0;
  
      function drawNextEdge() {
        if (idx >= edges.length) {
          // po narysowaniu krawędzi rysujemy wierzchołki
          for (let i = 0; i < m; i++) {
            drawVertex(left[i].x, left[i].y, 'a' + (i + 1));
          }
          for (let j = 0; j < n; j++) {
            drawVertex(right[j].x, right[j].y, 'b' + (j + 1));
          }
          currentAnimation = null;
          return;
        }
  
        const e = edges[idx++];
        drawEdge(e.x1, e.y1, e.x2, e.y2);
        currentAnimation = setTimeout(drawNextEdge, 60);
      }
  
      drawNextEdge();
    }
  
    clearCanvas();
    home();
  
    drawKnBtn.addEventListener('click', () => {
      const n = parseInt(nCompleteInput.value, 10);
      if (isNaN(n) || n < 1) {
        alert('Podaj n ≥ 1.');
        return;
      }
      drawCompleteGraph(n);
    });
  
    drawKmnBtn.addEventListener('click', () => {
      const m = parseInt(mBipInput.value, 10);
      const n = parseInt(nBipInput.value, 10);
      if (isNaN(m) || m < 1 || isNaN(n) || n < 1) {
        alert('Podaj m ≥ 1 i n ≥ 1.');
        return;
      }
      drawCompleteBipartite(m, n);
    });
  
    clearBtn.addEventListener('click', () => {
      stopCurrentAnimation();  // zatrzymujemy animację
      clearCanvas();
      home();
    });
  })();
  