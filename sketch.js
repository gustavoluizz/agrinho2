// Variáveis do jogo
let plantGrid;
let rows = 10;
let cols = 15;
let cellSize;
let money = 20; // Começamos com um pouco de dinheiro
let inventory = { milho: 0, tomate: 0 };

// Informações sobre as plantas
const PLANT_TYPES = {
  MILHO: { id: 'milho', cost: 5, sellPrice: 10, growthTime: 500, color: [255, 255, 0] },
  TOMATE: { id: 'tomate', cost: 8, sellPrice: 15, growthTime: 700, color: [255, 0, 0] }
};

// Estados da planta
const PLANT_STATES = {
  EMPTY: 0,
  SEED: 1,
  SPROUT: 2,
  READY: 3
};

// A ferramenta que o jogador está usando
let currentTool = 'none'; // Pode ser 'milho', 'tomate', ou 'colher'

function setup() {
  let canvas = createCanvas(800, 600);
  canvas.parent('game-container');
  
  cellSize = width / cols;
  
  // Inicializa o campo como vazio
  plantGrid = new Array(rows).fill(null).map(() => new Array(cols).fill(null));
  
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      plantGrid[r][c] = new Plant(r, c);
    }
  }
}

function draw() {
  background(139, 69, 19);
  
  // Desenha o campo e atualiza as plantas
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let plant = plantGrid[r][c];
      plant.update();
      plant.display();
    }
  }
  
  drawUI();
}

// Classe para a planta, agora mais flexível
class Plant {
  constructor(r, c) {
    this.r = r;
    this.c = c;
    this.state = PLANT_STATES.EMPTY;
    this.growthTime = 0;
    this.type = null; // Guarda o tipo de planta (milho, tomate)
  }
  
  update() {
    if (this.state === PLANT_STATES.SEED) {
      this.growthTime++;
      if (this.growthTime > this.type.growthTime * 0.2) {
        this.state = PLANT_STATES.SPROUT;
      }
    } else if (this.state === PLANT_STATES.SPROUT) {
      this.growthTime++;
      if (this.growthTime > this.type.growthTime) {
        this.state = PLANT_STATES.READY;
      }
    }
  }
  
  display() {
    let x = this.c * cellSize;
    let y = this.r * cellSize;
    
    // Desenha o quadrado do campo
    stroke(100, 50, 0);
    fill(139, 69, 19);
    rect(x, y, cellSize, cellSize);
    
    // Desenha a planta de acordo com o estado e tipo
    if (this.state === PLANT_STATES.SEED) {
      fill(100, 50, 0);
      ellipse(x + cellSize/2, y + cellSize/2, cellSize/4, cellSize/4);
    } else if (this.state === PLANT_STATES.SPROUT) {
      fill(0, 150, 0);
      rect(x + cellSize/2 - 5, y + cellSize/2, 10, cellSize/2);
    } else if (this.state === PLANT_STATES.READY) {
      fill(this.type.color);
      rect(x + cellSize/2 - 10, y + cellSize/2 - 20, 20, 40);
    }
  }
}

// Lógica de interação do mouse
function mousePressed() {
  let c = floor(mouseX / cellSize);
  let r = floor(mouseY / cellSize);
  
  // Interação com o campo de plantio
  if (r >= 0 && r < rows && c >= 0 && c < cols) {
    let plant = plantGrid[r][c];
    
    // Se a ferramenta for uma semente e o espaço estiver vazio
    if (currentTool !== 'colher' && currentTool !== 'none' && plant.state === PLANT_STATES.EMPTY) {
      let seedType = PLANT_TYPES[currentTool.toUpperCase()];
      
      if (money >= seedType.cost) {
        money -= seedType.cost;
        plant.state = PLANT_STATES.SEED;
        plant.growthTime = 0;
        plant.type = seedType;
      }
    } 
    // Se a ferramenta for colher e a planta estiver pronta
    else if (currentTool === 'colher' && plant.state === PLANT_STATES.READY) {
      inventory[plant.type.id]++;
      plant.state = PLANT_STATES.EMPTY;
      plant.type = null;
      console.log('Inventário:', inventory);
    }
  }
}

// Lógica para desenhar a UI (Loja, Inventário, Dinheiro)
function drawUI() {
  // Área da UI
  fill(50, 50, 50);
  rect(0, height - 100, width, 100);
  
  // Placar de dinheiro
  fill(255);
  textSize(24);
  textAlign(LEFT, TOP);
  text(`Dinheiro: $${money}`, 10, height - 90);
  
  // Loja - Botões de compra de sementes
  let buttonY = height - 80;
  let buttonX = 10;
  let buttonSize = 60;
  
  // Botão Semente de Milho
  drawShopButton('milho', buttonX, buttonY, buttonSize);
  buttonX += buttonSize + 10;
  
  // Botão Semente de Tomate
  drawShopButton('tomate', buttonX, buttonY, buttonSize);
  buttonX += buttonSize + 10;
  
  // Botão Colher
  fill(currentTool === 'colher' ? 100 : 150);
  rect(buttonX, buttonY, buttonSize, buttonSize);
  fill(255);
  textAlign(CENTER, CENTER);
  text('Colher', buttonX + buttonSize/2, buttonY + buttonSize/2);
  buttonX += buttonSize + 10;
  
  // Inventário e Venda
  let inventoryX = width - 250;
  textAlign(LEFT, TOP);
  fill(255);
  text('Inventário:', inventoryX, height - 90);
  text(`Milho: ${inventory.milho}`, inventoryX, height - 60);
  text(`Tomate: ${inventory.tomate}`, inventoryX, height - 30);
  
  // Botão Vender
  let sellButtonX = width - 100;
  let sellButtonY = height - 80;
  fill(100, 200, 100);
  rect(sellButtonX, sellButtonY, 80, 50);
  fill(0);
  textAlign(CENTER, CENTER);
  text('Vender', sellButtonX + 40, sellButtonY + 25);
}

// Função auxiliar para desenhar botões da loja
function drawShopButton(type, x, y, size) {
  let plantInfo = PLANT_TYPES[type.toUpperCase()];
  let isSelected = currentTool === type;
  
  fill(isSelected ? 100 : 150);
  rect(x, y, size, size);
  
  // Desenha o ícone
  fill(plantInfo.color);
  rect(x + size/4, y + size/4, size/2, size/2);
  
  // Desenha o preço
  fill(0);
  textSize(12);
  textAlign(CENTER);
  text(`$${plantInfo.cost}`, x + size/2, y + size - 5);
}

// Lógica para alternar a ferramenta e vender ao clicar nos botões da UI
function mouseReleased() {
  let buttonSize = 60;
  let buttonY = height - 80;
  
  // Botão de semente de milho
  if (mouseX > 10 && mouseX < 10 + buttonSize && mouseY > buttonY && mouseY < buttonY + buttonSize) {
    currentTool = 'milho';
  }
  // Botão de semente de tomate
  else if (mouseX > 10 + buttonSize + 10 && mouseX < 10 + buttonSize + 10 + buttonSize && mouseY > buttonY && mouseY < buttonY + buttonSize) {
    currentTool = 'tomate';
  }
  // Botão de colher
  else if (mouseX > 10 + buttonSize*2 + 20 && mouseX < 10 + buttonSize*2 + 20 + buttonSize && mouseY > buttonY && mouseY < buttonY + buttonSize) {
    currentTool = 'colher';
  }
  // Botão de vender
  else if (mouseX > width - 100 && mouseX < width - 20 && mouseY > height - 80 && mouseY < height - 30) {
    sellCrops();
  }
}

// Função para vender todos os itens do inventário
function sellCrops() {
  let totalSellPrice = 0;
  for (let item in inventory) {
    if (inventory[item] > 0) {
      let plantInfo = PLANT_TYPES[item.toUpperCase()];
      totalSellPrice += inventory[item] * plantInfo.sellPrice;
      inventory[item] = 0; // Zera a contagem
    }
  }
  money += totalSellPrice;
  console.log(`Vendeu tudo por $${totalSellPrice}! Dinheiro total: $${money}`);
}