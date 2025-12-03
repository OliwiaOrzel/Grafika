(() => {
    const draw = document.getElementById('draw');
    const trail = draw.getContext('2d');
    const turtleCanvas = document.getElementById('turtle');
    const tc = turtleCanvas.getContext('2d');
  
    const codeEl = document.getElementById('code');
    const runBtn = document.getElementById('run');
    const clearBtn = document.getElementById('clear');
  
    const kochBtn = document.getElementById('koch');
    const sierpinskiBtn = document.getElementById('sierpinski');
    const orderInput = document.getElementById('order');
  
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
      
    
  
    function stepForwardExact(d) {
      const steps = Math.ceil(Math.abs(d) / STEP_PX);
      const sign = Math.sign(d);
      for (let i = 0; i < steps; i++) {
        const a = T.ang * Math.PI / 180;
        const nx = T.x + sign * STEP_PX * Math.cos(a);
        const ny = T.y - sign * STEP_PX * Math.sin(a); // oś Y w dół, więc minus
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
      const sign = Math.sign(a);
      for (let i = 0; i < steps; i++) {
        T.ang = (T.ang + sign * STEP_DEG) % 360;
        drawTurtle();
      }
      T.ang = (T.ang + a - sign * STEP_DEG * steps) % 360;
    }
  
    function penUp() { T.pen = false; }
    function penDown() { T.pen = true; }
  
    function parseLine(line) {
      line = line.trim().toLowerCase();
      if (!line || line.startsWith('#')) return { type: 'nop' };
      const p = line.split(/\s+/);
      if (p[0] === 'pen' && p[1] === 'up') return { type: 'penup' };
      if (p[0] === 'pen' && p[1] === 'down') return { type: 'pendown' };
      if (p[0] === 'forward') return { type: 'forward', d: parseFloat(p[1]) || 0 };
      if (p[0] === 'turn') return { type: 'turn', a: parseFloat(p[1]) || 0 };
      if (p[0] === 'color') return { type: 'color', value: p.slice(1).join(' ') };
      if (p[0] === 'clear') return { type: 'clear' };
      return { type: 'nop' };
    }
  
    function compile(text) {
      return text.split('\n').map(parseLine);
    }
  
    let queue = [];
    let running = false;
  
    function enqueue(cmds) {
      queue.push(...cmds);
      if (!running) animate();
    }
  
    function animate() {
      running = true;
      if (queue.length === 0) {
        running = false;
        return;
      }
  
      const cmd = queue.shift();
  
      switch (cmd.type) {
        case 'forward':
          if (cmd.d !== 0) stepForwardExact(cmd.d);
          break;
        case 'turn':
          if (cmd.a !== 0) stepTurnExact(cmd.a);
          break;
        case 'penup':
          penUp();
          break;
        case 'pendown':
          penDown();
          break;
        case 'color':
          T.color = cmd.value;
          break;
        case 'clear':
          trail.clearRect(0, 0, draw.width, draw.height);
          break;
        case 'move':  // NOWY TYP – teleport w konkretne (x,y)
          T.x = cmd.x;
          T.y = cmd.y;
          drawTurtle();
          break;
        // 'nop' nic nie robi
      }
  
      drawTurtle();
      requestAnimationFrame(animate);
    }
  
    function home() {
      T.x = draw.width / 2;
      T.y = draw.height / 2;
      T.ang = 0;
      drawTurtle();
    }
  
    home();
  
  
    if (runBtn) {
      runBtn.onclick = () => {
        const cmds = compile(codeEl.value);
        enqueue(cmds);
      };
    }
  
    if (clearBtn) {
      clearBtn.onclick = () => {
        trail.clearRect(0, 0, draw.width, draw.height);
        home();
      };
    }
  
  
    function setTurtle(x, y, ang) {
      T.x = x;
      T.y = y;
      T.ang = ang;
      drawTurtle();
    }
  
    // Trójkąt Sierpińskiego
  
    function sierpinskiCommands(level, size) {
      const commands = [];
  
      const cx = draw.width / 2;
      const cy = draw.height / 2;
      const h = Math.sqrt(3) / 2 * size;
  
      // dolny-lewy wierzchołek tak, żeby środek był w (cx, cy)
      const startX = cx - size / 2;
      const startY = cy + h / 3;
  
      function drawTriangle(x, y, s, lvl) {
        if (lvl === 0) {
          // pojedynczy trójkąt równoboczny
          commands.push({ type: 'penup' });
          commands.push({ type: 'move', x, y });
          commands.push({ type: 'pendown' });
  
          commands.push({ type: 'forward', d: s });
          commands.push({ type: 'turn', a: 120 });
          commands.push({ type: 'forward', d: s });
          commands.push({ type: 'turn', a: 120 });
          commands.push({ type: 'forward', d: s });
          commands.push({ type: 'turn', a: 120 });
  
          commands.push({ type: 'penup' });
        } else {
          // 3 mniejsze trójkąty
          drawTriangle(x, y, s / 2, lvl - 1);                         // lewy dół
          drawTriangle(x + s / 2, y, s / 2, lvl - 1);                 // prawy dół
          drawTriangle(x + s / 4, y - s * Math.sqrt(3) / 4, s / 2, lvl - 1); // górny
        }
      }
  
      const lvl = Math.max(0, level - 1); // poziom 1 = pojedynczy trójkąt
      drawTriangle(startX, startY, size, lvl);
  
      return commands;
    }
  
    // Płatek Kocha
  
    function kochSnowflakeCommands(level) {
      const commands = [];
      const margin = 20;
      const totalScale = Math.min(draw.width - 2 * margin, draw.height - 2 * margin);
  
      const lvl = Math.max(0, level - 1);
      const baseLen = totalScale / 3; // szerokość całego płatka
  
      // Długość najprostszej linii w najniższym poziomie
      const len = baseLen / Math.pow(3, lvl);
      const interiorAngle = 60;
  
      const cx = draw.width / 2;
      const cy = draw.height / 2;
  
      // na podstawie długości boku liczymy wektor położenia trójkąta
      const fullSide = len * Math.pow(3, lvl);
      const h = Math.sqrt(3) / 2 * fullSide;
  
      const startX = cx - fullSide / 2;
      const startY = cy + h / 3;
  
      function koch(l, size) {
        if (l === 0) {
          commands.push({ type: 'forward', d: size });
        } else {
          const newSize = size / 3;
          koch(l - 1, newSize);
          commands.push({ type: 'turn', a: -60 });
          koch(l - 1, newSize);
          commands.push({ type: 'turn', a: 120 });
          koch(l - 1, newSize);
          commands.push({ type: 'turn', a: -60 });
          koch(l - 1, newSize);
        }
      }
  
      commands.push({ type: 'clear' });
      commands.push({ type: 'penup' });
      commands.push({ type: 'move', x: startX, y: startY });
      commands.push({ type: 'pendown' });
      commands.push({ type: 'color', value: 'blue' });
  
      // 3 boki trójkąta równobocznego
      for (let i = 0; i < 3; i++) {
        koch(lvl, len * Math.pow(3, lvl));
        commands.push({ type: 'turn', a: 180 - interiorAngle });
      }
  
      commands.push({ type: 'penup' });
      return commands;
    }
  
  
    if (kochBtn && orderInput) {
      kochBtn.onclick = () => {
        let level = parseInt(orderInput.value);
        if (isNaN(level) || level < 1) level = 1; // poziom 1 = najprostszy
        if (level > 7) level = 7;
  
        queue = []; // czyścimy kolejkę, żeby nie mieszać z interpreterem
        const cmds = kochSnowflakeCommands(level);
        enqueue(cmds);
      };
    }
  
    if (sierpinskiBtn && orderInput) {
      sierpinskiBtn.onclick = () => {
        let level = parseInt(orderInput.value);
        if (isNaN(level) || level < 1) level = 1;
        if (level > 7) level = 7;
  
        queue = [];
        const size = 250; // wielkość trójkąta
        const cmds = sierpinskiCommands(level, size);
        cmds.unshift({ type: 'clear' });
        cmds.splice(1, 0, { type: 'color', value: 'red' }); 
        enqueue(cmds);
      };
    }
  
    window.compile = compile;
    window.enqueue = enqueue;
    window.home = home;
  })();
  