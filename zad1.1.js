(() => {
    const draw = document.getElementById('draw');
    const trail = draw.getContext('2d');
    const turtleCanvas = document.getElementById('turtle');
    const tc = turtleCanvas.getContext('2d');
  
    const codeEl = document.getElementById('code');
    const runBtn = document.getElementById('run');
    const clearBtn = document.getElementById('clear');
  
    class Turtle {
      constructor(x, y) {
        this.x = x;
        this.y = y;
        this.ang = 0; // w stopniach
        this.pen = true;
        this.color = 'black';
      }
    }
  
    const T = new Turtle(draw.width/2, draw.height/2);
    const STEP_PX = 2;
    const STEP_DEG = 8;
  
    function drawTurtle() {
        tc.clearRect(0, 0, turtleCanvas.width, turtleCanvas.height);
      }      
  
    function stepForwardExact(d) {
      const steps = Math.ceil(Math.abs(d)/STEP_PX);  // ile krokow musimy zrobic
      const sign = Math.sign(d); // kierunek kroków
      for (let i=0;i<steps;i++){  //wykonujemy kazdy maly krok po kolei
        const a = T.ang * Math.PI / 180;
        const nx = T.x + sign*STEP_PX*Math.cos(a);
        const ny = T.y - sign*STEP_PX*Math.sin(a);  //obliczamy nowe pozycje zolwia
        if(T.pen){
          trail.beginPath();
          trail.moveTo(T.x, T.y);
          trail.lineTo(nx, ny);
          trail.strokeStyle = T.color;
          trail.stroke();
        }
        T.x = nx; T.y = ny;
        drawTurtle();
      }
    }
  
    // obrót złówia
    function stepTurnExact(a) {
      const steps = Math.ceil(Math.abs(a)/STEP_DEG);  // ile obrotow musimy wykonac
      const sign = Math.sign(a);  // kierunek obrotu
      for (let i=0;i<steps;i++){  // maly kat obrotu
        T.ang = (T.ang + sign*STEP_DEG) % 360; 
        drawTurtle();
      }
      T.ang = (T.ang + a - sign*STEP_DEG*steps) % 360; //poprawia kąt złówia o brakujace stopnie po wszystkidh krokach
    }
  
    function penUp(){ T.pen = false; } // ruch bez rysowania
    function penDown(){ T.pen = true; } // ruch z rysowaniem
  
    function parseLine(line){
      line = line.trim().toLowerCase(); // usuwa spacje i zmiania na małe litery
      if(!line || line.startsWith('#')) return {type:'nop'}; // pusta linia - nic nie robi
      const p = line.split(/\s+/); //dzieli linię na słowa
      if(p[0]==='pen' && p[1]==='up') return {type:'penup'};
      if(p[0]==='pen' && p[1]==='down') return {type:'pendown'};
      if(p[0]==='forward') return {type:'forward', d: parseFloat(p[1])||0}; //parser konwertuje tekst na liczbe i zabezpiecza przed bledem
      if(p[0]==='turn') return {type:'turn', a: parseFloat(p[1])||0};
      if(p[0]==='color') return {type:'color', value: p.slice(1).join(' ')};
      if(p[0]==='clear') return {type:'clear'};
      return {type:'nop'};
    }
  
    function compile(text){ return text.split('\n').map(parseLine); } //zwraca polecenia gotowe do wykonania
  
    let queue = [], running = false; // tablica komend
    function enqueue(cmds){
      queue.push(...cmds);  // wszystkie polecenia do kolejki
      if(!running) animate();
    }
  
    function animate(){
      running = true;
      if(queue.length===0){ running=false; return; } //nie ma komend - animacja nie dziala
      const cmd = queue.shift(); //pobiera pierwsze polecenie z kolejki i usuwa z tablicy
  
      switch(cmd.type){
        case 'forward': if(cmd.d!==0) stepForwardExact(cmd.d); break;
        case 'turn': if(cmd.a!==0) stepTurnExact(cmd.a); break;
        case 'penup': penUp(); break;
        case 'pendown': penDown(); break;
        case 'color': T.color = cmd.value; break;
        case 'clear': trail.clearRect(0,0,draw.width,draw.height); break;
      }
  
      drawTurtle();  
      requestAnimationFrame(animate); 
    }
  
    function home(){
      T.x = draw.width/2;
      T.y = draw.height/2;
      T.ang = 0;
      drawTurtle();
    }
  
    home();
  
    if(runBtn) runBtn.onclick = () => {
      const cmds = compile(codeEl.value);
      enqueue(cmds);
    };
    if(clearBtn) clearBtn.onclick = () => {
      trail.clearRect(0,0,draw.width,draw.height);
      home();
    };
  
    window.compile = compile;
    window.enqueue = enqueue;
    window.home = home;
  })();