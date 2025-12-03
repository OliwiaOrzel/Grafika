(() => {
  const draw = document.getElementById('draw');
  const trail = draw.getContext('2d');
  const turtleCanvas = document.getElementById('turtle');

  class Turtle {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.ang = 0;
      this.pen = true;
      this.color = 'black';
    }
  }

  const T = new Turtle(draw.width / 2, draw.height / 2); // złów startuje na środku ekranu
  const STEP_PX = 5; // maks długość kroku
  const STEP_DEG = 12; // maks. zmiana kąta przy kroku

  function stepForwardExact(d, callback) {
    let remaining = Math.abs(d), sign = Math.sign(d);
    function step() {
      if (remaining <= 0) { if (callback) callback(); return; } // jeśli nic nie zostało do przejscia ruch sie kończy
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
      requestAnimationFrame(step);
    }
    step();
  }

  function stepTurnExact(a, callback) {
    let remaining = Math.abs(a), sign = Math.sign(a);
    function step() {
      if (remaining <= 0) { if (callback) callback(); return; }
      const move = Math.min(STEP_DEG, remaining);
      T.ang = (T.ang + sign * move) % 360; // aktualizacja kąta
      remaining -= move;
      requestAnimationFrame(step);
    }
    step();
  }

  function penUp() { T.pen = false; }
  function penDown() { T.pen = true; } // złów zaczyna rysować linię do przodu

  function home() {
    T.x = draw.width / 2;
    T.y = draw.height / 2;
    T.ang = 0;
  }

  function moveTo(x, y, callback) {
    let dx = x - T.x;
    let dy = y - T.y;
    let dist = Math.sqrt(dx * dx + dy * dy);
    let angleTo = Math.atan2(-dy, dx) * 180 / Math.PI;
    stepTurnExact(angleTo - T.ang, () => {
      penUp();
      stepForwardExact(dist, () => {
        penDown();
        if (callback) callback();
      });
    });
  }

  function drawPolygon(sides, length, callback) {
    let i = 0;
    function stepPolygon() { // funkcja rysująca kolejny bok
      if (i >= sides) { if (callback) callback(); return; }
      stepForwardExact(length, () => {
        stepTurnExact(360 / sides, () => {
          i++;
          stepPolygon();
        });
      });
    }
    stepPolygon();
  }

  function drawPolygonAt(x, y, sides, color, callback) {
    T.color = color;
    moveTo(x, y, () => {
      drawPolygon(sides, 40, () => {
        if (callback) callback();
      });
    });
  }

  // Rysowanie wielokątów w okręgu
  function drawPolygonsCircle() {
    const centerX = draw.width / 2;
    const centerY = draw.height / 2;
    const radius = 75;

    // Trójkąt (3 boki, czerwony)
    let angle1 = 0 * 360 / 5;
    let x1 = centerX + radius * Math.cos(angle1 * Math.PI / 180);
    let y1 = centerY + radius * Math.sin(angle1 * Math.PI / 180);
    drawPolygonAt(x1, y1, 3, 'red', () => {

      // Kwadrat (4 boki, niebieski)
      let angle2 = 1 * 360 / 5;
      let x2 = centerX + radius * Math.cos(angle2 * Math.PI / 180);
      let y2 = centerY + radius * Math.sin(angle2 * Math.PI / 180);
      drawPolygonAt(x2, y2, 4, 'blue', () => {

        // Pięciokąt (zielony)
        let angle3 = 2 * 360 / 5;
        let x3 = centerX + radius * Math.cos(angle3 * Math.PI / 180);
        let y3 = centerY + radius * Math.sin(angle3 * Math.PI / 180);
        drawPolygonAt(x3, y3, 5, 'green', () => {

          // Sześciokąt (czarny)
          let angle4 = 3 * 360 / 5;
          let x4 = centerX + radius * Math.cos(angle4 * Math.PI / 180);
          let y4 = centerY + radius * Math.sin(angle4 * Math.PI / 180);
          drawPolygonAt(x4, y4, 6, 'black', () => {

            // Ośmiokąt (pomarańczowy)
            let angle5 = 4 * 360 / 5;
            let x5 = centerX + radius * Math.cos(angle5 * Math.PI / 180);
            let y5 = centerY + radius * Math.sin(angle5 * Math.PI / 180);
            drawPolygonAt(x5, y5, 8, 'orange');
          });
        });
      });
    });
  }

  home();
  drawPolygonsCircle();
})();
