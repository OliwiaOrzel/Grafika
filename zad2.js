(() => {
    const draw = document.getElementById('draw');
    const trail = draw.getContext('2d');
    const turtleCanvas = document.getElementById('turtle');
    const tc = turtleCanvas.getContext('2d');
  
    const sidesInput = document.getElementById('sides');
    const drawPolygonBtn = document.getElementById('drawPolygonBtn');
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
  
    function drawTurtle() {
      tc.clearRect(0, 0, turtleCanvas.width, turtleCanvas.height);
    }
  
    // krok do przodu
    function stepForwardExact(d, callback) {
      let remaining = Math.abs(d);
      const sign = Math.sign(d) || 1;
  
      function step() {
        if (remaining <= 0) {
          if (callback) callback();
          return;
        }
        const move = Math.min(STEP_PX, remaining);
        const a = T.ang * Math.PI / 180;
        const nx = T.x + sign * move * Math.cos(a);
        const ny = T.y - sign * move * Math.sin(a);
  
        if (T.pen) {
          trail.beginPath();
          trail.moveTo(T.x, T.y);
          trail.lineTo(nx, ny);
          trail.strokeStyle = T.color;
          trail.stroke();
        }
  
        T.x = nx;
        T.y = ny;
        remaining -= move;
        drawTurtle();
        requestAnimationFrame(step);
      }
  
      step();
    }
  
    // funkcja obrotu
    function stepTurnExact(a, callback) {
      let remaining = Math.abs(a);
      const sign = Math.sign(a) || 1;
  
      function step() {
        if (remaining <= 0) {
          if (callback) callback();
          return;
        }
        const move = Math.min(STEP_DEG, remaining);
        T.ang = (T.ang + sign * move) % 360;
        remaining -= move;
        drawTurtle();
        requestAnimationFrame(step);
      }
  
      step();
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
  
    // rysowanie wielokąta foremnego
    function drawRegularPolygon(n) {
      if (n < 3) return;
  
      clearCanvas();
      home();
  
      const centerX = draw.width / 2;
      const centerY = draw.height / 2;
  
      const radius = Math.min(draw.width, draw.height) * 0.25;
  
      const sideLength = 2 * radius * Math.sin(Math.PI / n);
      const angleDeg = 360 / n;
  
      const theta1 = -Math.PI / 2;
      const theta2 = theta1 + 2 * Math.PI / n;
  
      // ustawiamy żółwia na pierwszym wierzchołku
      T.x = centerX + radius * Math.cos(theta1);
      T.y = centerY - radius * Math.sin(theta1);
  
      // kierunek ruchu: od pierwszego do drugiego wierzchołka
      const headingRad = Math.atan2(
        Math.sin(theta2) - Math.sin(theta1),
        Math.cos(theta2) - Math.cos(theta1)
      );
      T.ang = headingRad * 180 / Math.PI;
  
      penDown();
  
      let i = 0;
      function drawSide() {
        if (i >= n) {
          drawTurtle();
          return;
        }
        stepForwardExact(sideLength, () => {
          stepTurnExact(angleDeg, () => {
            i++;
            drawSide();
          });
        });
      }
  
      drawSide();
    }
  
    clearCanvas();
    home();
  
    drawPolygonBtn.addEventListener('click', () => {
      const n = parseInt(sidesInput.value, 10);
      if (isNaN(n) || n < 3) {
        alert('Podaj liczbę boków co najmniej 3.');
        return;
      }
      drawRegularPolygon(n);
    });
  
    clearBtn.addEventListener('click', () => {
      clearCanvas();
      home();
    });
  })();
  