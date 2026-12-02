/**
 * Frost Night
 * Nicolas Robledo Sanchez
 *
 * A farmer has to cover the sunflowers before the night frost freezes them.
 * Idea based on "The Last Lovely Day", an example found on OpenProcessing.
 */

"use strict";

// Counts since the game started
let timer = 0;

// This is when the sunset and the night begin
const sunsetStart = 600;
const nightStart = 1200;

// Until the player clicks the start button
let gameStarted = false;

// The buttons of the panels 
const startButton = { x: 350, y: 330, width: 200, height: 50, label: "START" };
const replayButton = { x: 350, y: 290, width: 200, height: 50, label: "PLAY AGAIN" };

// True when a sunflower freezes
let gameOver = false;

// True when the player survives the night
let gameWon = false;

// The night ends and the sun comes back
const dawnStart = 2400;

// The day is back and the player wins
const winTime = 3000;

// How long a cover lasts on the flowers
const coverDuration = 420;

// The sun
const sun = {
    x: 780,
    y: 100,
    size: 110
};

// The moon
const moon = {
    x: 780,
    y: 600,
    size: 110
};

//the farmer 
const farmer = {
    x: 450,
    y: 570,
    width: 50,
    height: 90,
    speed: 5,
    isMoving: false
};

// The images of my farmer walking and blinking
let walkImage;
let blinkImage;

// Walk animation
const walkAnimation = {
    frameWidth: 100,
    frameHeight: 160,
    sequence: [0, 1, 0, 2],
    currentStep: 0,
    counter: 0,
    frameTime: 8
};

// Blink animation
const blinkAnimation = {
    frameWidth: 40,
    frameHeight: 16,
    sequence: [0, 0, 0, 0, 0, 0, 0, 1, 2, 1],
    currentStep: 0,
    counter: 0,
    frameTime: 12
};

//this is my sunflowers array
let sunflowers = [
    { x: 130, y: 500, stemHeight: 130, size: 65, coverTimer: 0, frost: 0, frostRate: 0.3 },
    { x: 290, y: 500, stemHeight: 150, size: 70, coverTimer: 0, frost: 0, frostRate: 0.5 },
    { x: 450, y: 500, stemHeight: 120, size: 65, coverTimer: 0, frost: 0, frostRate: 0.35 },
    { x: 610, y: 500, stemHeight: 145, size: 70, coverTimer: 0, frost: 0, frostRate: 0.6 },
    { x: 770, y: 500, stemHeight: 135, size: 65, coverTimer: 0, frost: 0, frostRate: 0.4 }
];

// The array of stars
let stars = [
    { x: 80, y: 60, size: 6 },
    { x: 200, y: 130, size: 4 },
    { x: 310, y: 50, size: 5 },
    { x: 420, y: 150, size: 4 },
    { x: 520, y: 70, size: 6 },
    { x: 640, y: 180, size: 4 },
    { x: 730, y: 60, size: 5 },
    { x: 150, y: 220, size: 4 },
    { x: 560, y: 240, size: 5 },
    { x: 850, y: 140, size: 4 }
];

// The array of mountains
let mountains = [
    { x: 100, width: 380, height: 220 },
    { x: 350, width: 420, height: 280 },
    { x: 620, width: 400, height: 240 },
    { x: 850, width: 360, height: 200 }
];

// The array of small flowers on the ground
let smallFlowers = [
    { x: 50, y: 530, colour: "#ff9ebb" },
    { x: 140, y: 575, colour: "#ffffff" },
    { x: 220, y: 520, colour: "#c7a8f5" },
    { x: 330, y: 580, colour: "#ff9ebb" },
    { x: 400, y: 525, colour: "#ffffff" },
    { x: 520, y: 585, colour: "#c7a8f5" },
    { x: 600, y: 530, colour: "#ff9ebb" },
    { x: 700, y: 575, colour: "#ffffff" },
    { x: 790, y: 525, colour: "#c7a8f5" },
    { x: 860, y: 580, colour: "#ff9ebb" }
];

// The array of grass on the ground
let grass = [
    { x: 30, y: 560 }, { x: 95, y: 520 }, { x: 180, y: 590 },
    { x: 265, y: 550 }, { x: 360, y: 530 }, { x: 450, y: 590 },
    { x: 560, y: 545 }, { x: 650, y: 590 }, { x: 740, y: 540 },
    { x: 820, y: 560 }, { x: 880, y: 525 }, { x: 480, y: 515 }
];

// Creates the canvas and loads the images of the farmer
async function setup() {
    createCanvas(900, 600);

    walkImage = await loadImage("assets/images/farmer-walk.png");
    blinkImage = await loadImage("assets/images/farmer-blink.png");
}

// Shows the start screen until the player clicks the button, then plays the game
function draw() {
    if (gameStarted === false) {
        drawStartScreen();
    }
    else {
        playGame();
    }
}

// Everything that happens while the game is running
function playGame() {
    timer = timer + 1;
    let phase = getPhase();

    drawSky(phase);

    if (phase === "night") {
        drawMoon();

        for (let star of stars) {
            drawStar(star);
        }
    }
    else if (phase === "dawn") {
        drawMoon();
        drawSun();
    }
    else {
        drawSun();
    }

    drawMountains(phase);
    drawGround(phase);
    drawGroundDetails(phase);

    for (let sunflower of sunflowers) {
        updateSunflower(sunflower, phase);
        drawSunflower(sunflower);
    }

    drawFarmer(farmer);
    moveFarmer(farmer);
    moveSun(phase);
    moveMoon(phase);

    drawInstructions();

    if (timer >= winTime) {
        gameWon = true;
    }

    if (gameOver) {
        drawGameOver();
        noLoop();
    }
    else if (gameWon) {
        drawWin();
        noLoop();
    }
}

function drawGround(phase) {
    push();
    noStroke();

    if (phase === "night") {
        fill("#2f4a2a");
    }
    else {
        fill("#6b8f3a");
    }

    rect(0, 490, 950, 140);
    pop();
}

//this draws the sun 
function drawSun() {
    push();
    noStroke();
    fill("#ffb300");
    ellipse(sun.x, sun.y, sun.size);
    pop();
}

function moveSun(phase) {
    if (phase === "sunset") {
        sun.y = sun.y + 0.8;
    }

    if (phase === "dawn" && sun.y > 100) {
        sun.y = sun.y - 0.8;
    }
}

//this draws the moon
function drawMoon() {
    push();
    noStroke();
    fill("#f1f1e6");
    ellipse(moon.x, moon.y, moon.size);
    pop();
}

// This makes the moon rises during the night and stops at the top
function moveMoon(phase) {
    if (phase === "night" && moon.y > 100) {
        moon.y = moon.y - 0.8;
    }

    if (phase === "dawn" && moon.y < 600) {
        moon.y = moon.y + 0.8;
    }
}

//this draws my stars
function drawStar(star) {
    push();
    noStroke();
    fill("#ffffff");
    ellipse(star.x, star.y, star.size);
    pop();
}

//This is going to phase the day into "day", "sunset", "night" and "dawn"
function getPhase() {
    if (timer < sunsetStart) {
        return "day";
    }
    else if (timer < nightStart) {
        return "sunset";
    }
    else if (timer < dawnStart) {
        return "night";
    }
    else {
        return "dawn";
    }
}

//this change the color of the sky on the phases
function drawSky(phase) {
    if (phase === "day") {
        background("#8ecae6");
    }
    else if (phase === "sunset") {
        background("#f4a261");
    }
    else if (phase === "night") {
        background("#0b1d3a");
    }
    else {
        background("#FAE1AA");
    }
}

// this is the farmer
function drawFarmer(farmer) {
    // If the images did not load yet, we do not draw the farmer
    if (walkImage === undefined || blinkImage === undefined) {
        return;
    }

    push();
    noStroke();

    if (farmer.isMoving) {
        updateAnimation(walkAnimation);
    }
    else {
        walkAnimation.currentStep = 0;
    }

    updateAnimation(blinkAnimation);

    let walkFrame = walkAnimation.sequence[walkAnimation.currentStep];
    let blinkFrame = blinkAnimation.sequence[blinkAnimation.currentStep];

    let farmerTopY = farmer.y - walkAnimation.frameHeight;

    // The body
    image(
        walkImage,
        farmer.x - walkAnimation.frameWidth / 2,
        farmerTopY,
        walkAnimation.frameWidth,
        walkAnimation.frameHeight,
        walkFrame * walkAnimation.frameWidth,
        0,
        walkAnimation.frameWidth,
        walkAnimation.frameHeight
    );

    // The eyes
    image(
        blinkImage,
        farmer.x - blinkAnimation.frameWidth / 2,
        farmerTopY + 29,
        blinkAnimation.frameWidth,
        blinkAnimation.frameHeight,
        blinkFrame * blinkAnimation.frameWidth,
        0,
        blinkAnimation.frameWidth,
        blinkAnimation.frameHeight
    );

    pop();
}

// Moves the farmer left or right while an arrow key is held down. 
// He cannot leave the canvas.
function moveFarmer(farmer) {
    farmer.isMoving = false;

    if (keyIsDown(LEFT_ARROW)) {
        farmer.x = farmer.x - farmer.speed;
        farmer.isMoving = true;
    }

    if (keyIsDown(RIGHT_ARROW)) {
        farmer.x = farmer.x + farmer.speed;
        farmer.isMoving = true;
    }

    // Left limit
    if (farmer.x < 25) {
        farmer.x = 25;
    }

    // Right limit
    if (farmer.x > 875) {
        farmer.x = 875;
    }
}

//I draw the sunflowers here
function drawSunflower(sunflower) {

    let flowerHeadY = sunflower.y - sunflower.stemHeight;

    push();

    // Stem
    stroke("#3f7d3a");
    strokeWeight(7);
    line(sunflower.x, sunflower.y, sunflower.x, flowerHeadY);

    // Petals (4 straight and 4 diagonal)
    noStroke();
    fill("#ffd23d");
    ellipse(sunflower.x - sunflower.size / 2, flowerHeadY, sunflower.size / 2);
    ellipse(sunflower.x + sunflower.size / 2, flowerHeadY, sunflower.size / 2);
    ellipse(sunflower.x, flowerHeadY - sunflower.size / 2, sunflower.size / 2);
    ellipse(sunflower.x, flowerHeadY + sunflower.size / 2, sunflower.size / 2);
    ellipse(sunflower.x - sunflower.size / 3, flowerHeadY - sunflower.size / 3, sunflower.size / 2);
    ellipse(sunflower.x + sunflower.size / 3, flowerHeadY - sunflower.size / 3, sunflower.size / 2);
    ellipse(sunflower.x - sunflower.size / 3, flowerHeadY + sunflower.size / 3, sunflower.size / 2);
    ellipse(sunflower.x + sunflower.size / 3, flowerHeadY + sunflower.size / 3, sunflower.size / 2);

    // Center
    fill("#3b260e");
    ellipse(sunflower.x, flowerHeadY, sunflower.size * 0.6);

    pop();

    // the flower turns icy blue as the frost goes up
    fill(160, 210, 255, sunflower.frost * 2);
    noStroke();
    ellipse(sunflower.x, flowerHeadY, sunflower.size * 1.6);

    // Cover the sunflower
    if (sunflower.coverTimer > 0) {
        fill("#dfe6f2");
        ellipse(sunflower.x, flowerHeadY, sunflower.size * 1.7, sunflower.size * 1.5);
        fill("#b8c4de");
        ellipse(sunflower.x, flowerHeadY + sunflower.size * 0.6, sunflower.size * 0.5, sunflower.size * 0.3);
    }
}

// Covers the sunflower if the farmer is close enough to it
function coverSunflower(sunflower, farmer) {
    let distance = dist(farmer.x, farmer.y, sunflower.x, sunflower.y);

    if (distance < 100) {
        sunflower.coverTimer = coverDuration;
    }
}

function updateSunflower(sunflower, phase) {
    if (sunflower.coverTimer > 0) {
        // the cover wears out and the frost goes down
        sunflower.coverTimer = sunflower.coverTimer - 1;

        if (sunflower.frost > 0) {
            sunflower.frost = sunflower.frost - 0.5;
        }
    }
    else if (phase === "night") {
        // the frost goes up
        sunflower.frost = sunflower.frost + sunflower.frostRate;

        if (sunflower.frost >= 100) {
            gameOver = true;
        }
    }
    else if (phase === "dawn" && sunflower.frost > 0) {
        sunflower.frost = sunflower.frost - 0.5;
    }
}

// Counts frames; every frameTime frames it moves to the next step of the sequence
function updateAnimation(animation) {
    animation.counter = animation.counter + 1;

    if (animation.counter >= animation.frameTime) {
        animation.counter = 0;
        animation.currentStep = animation.currentStep + 1;

        if (animation.currentStep >= animation.sequence.length) {
            animation.currentStep = 0;
        }
    }
}

// Here i draw the mountains behind the ground and i try to change the color with the phase
function drawMountains(phase) {
    push();
    noStroke();

    if (phase === "day") {
        fill("#9bb1c7");
    }
    else if (phase === "sunset") {
        fill("#b87d6a");
    }
    else if (phase === "night") {
        fill("#14264a");
    }
    else {
        fill("#c9a08b");
    }

    for (let mountain of mountains) {
        triangle(mountain.x - mountain.width / 2, 580, mountain.x, 480 - mountain.height, mountain.x + mountain.width / 2, 580);
    }

    pop();
}

// Here i draw the grass and the small flowers on the ground as decoration
function drawGroundDetails(phase) {
    push();

    // This is my Grass 
    strokeWeight(3);

    if (phase === "night") {
        stroke("#233a20");
    }
    else {
        stroke("#4a6b27");
    }

    for (let tuft of grass) {
        line(tuft.x, tuft.y, tuft.x - 5, tuft.y - 12);
        line(tuft.x, tuft.y, tuft.x, tuft.y - 15);
        line(tuft.x, tuft.y, tuft.x + 5, tuft.y - 12);
    }

    // Small flowers on the ground
    for (let flower of smallFlowers) {
        drawSmallFlower(flower);
    }

    pop();
}

// Draws one small flower: stem, petals and center
function drawSmallFlower(flower) {
    stroke("#3f7d3a");
    strokeWeight(2);
    line(flower.x, flower.y, flower.x, flower.y - 16);

    noStroke();
    fill(flower.colour);
    ellipse(flower.x - 5, flower.y - 18, 8);
    ellipse(flower.x + 5, flower.y - 18, 8);
    ellipse(flower.x, flower.y - 23, 8);
    ellipse(flower.x, flower.y - 13, 8);

    fill("#ffd166");
    ellipse(flower.x, flower.y - 18, 6);
}

// Draws a rounded panel to put the texts on
function drawPanel(x, y, w, h) {
    push();
    fill("#fff8e7");
    stroke("#514238");
    strokeWeight(3);
    rect(x, y, w, h, 20);
    pop();
}

// This shows the controls at the top left on how to play
function drawInstructions() {
    drawPanel(10, 10, 420, 46);
    push();
    fill("#6b5a4e");
    textSize(18);
    textFont("Olympia");
    textAlign(LEFT, CENTER);
    text("Arrow keys: move     C: cover a sunflower", 25, 33);
    pop();
}

// This is the start screen with its panel and button
function drawStartScreen() {
    drawSky("day");
    drawSun();
    drawMountains("day");
    drawGround("day");
    drawGroundDetails("day");

    for (let sunflower of sunflowers) {
        drawSunflower(sunflower);
    }

    drawFarmer(farmer);

    drawPanel(250, 130, 400, 270);

    push();
    fill("#6b5a4e");
    textFont("Olympia");
    textAlign(CENTER, CENTER);
    textSize(44);
    text("Frost Night", 450, 185);
    textSize(18);
    text("The frost is coming tonight.", 450, 240);
    text("Cover the sunflowers before they freeze!", 450, 268);
    text("Arrow keys: move     C: cover", 450, 305);
    pop();

    drawButton(startButton);
}

//this is a game over if a sunflower freezes
function drawGameOver() {
    drawPanel(250, 170, 400, 230);

    push();
    fill("#6b5a4e");
    textFont("Olympia");
    textAlign(CENTER, CENTER);
    textSize(34);
    text("A sunflower froze!", 450, 225);
    textSize(18);
    text("The frost won this time.", 450, 262);
    textSize(16);
    text("or press R", 450, 372);
    pop();

    drawButton(replayButton);
}

// this is when you win the game and your sunflowers didnt freeze
function drawWin() {
    drawPanel(220, 170, 460, 230);

    push();
    fill("#6b5a4e");
    textFont("Olympia");
    textAlign(CENTER, CENTER);
    textSize(34);
    text("You saved the sunflowers!", 450, 225);
    textSize(18);
    text("Morning has come.", 450, 262);
    textSize(16);
    text("or press R", 450, 372);
    pop();

    drawButton(replayButton);
}

// Draws the button for the game and it gets kind of lighter when the mouse is over it
function drawButton(button) {
    push();
    stroke("#6b5a4e");
    strokeWeight(3);

    if (isMouseOver(button)) {
        fill("#c4ffb8");
    }
    else {
        fill("#e0ffd1");
    }

    rect(button.x, button.y, button.width, button.height, 15);

    noStroke();
    fill("#6b5a4e");
    textFont("Olympia");
    textSize(24);
    textAlign(CENTER, CENTER);
    text(button.label, button.x + button.width / 2, button.y + button.height / 2);
    pop();
}

// Returns true if the mouse is on top of the button, and false otherwise
function isMouseOver(button) {
    return (mouseX > button.x &&
        mouseX < button.x + button.width &&
        mouseY > button.y &&
        mouseY < button.y + button.height);
}

// Starts or restarts the game when a button is clicked
function mousePressed() {
    if (gameStarted === false && isMouseOver(startButton)) {
        gameStarted = true;
    }
    else if ((gameOver || gameWon) && isMouseOver(replayButton)) {
        restartGame();
    }
}

// This runs once every time the key "c" is pressed and the key "r"
function keyPressed() {
    if (key === "c") {
        for (let sunflower of sunflowers) {
            coverSunflower(sunflower, farmer);
        }
    }

    if (key === "r" && (gameOver || gameWon)) {
        restartGame();
    }
}

// Everything starts all over again
function restartGame() {
    timer = 0;
    gameOver = false;
    gameWon = false;
    farmer.x = 450;
    sun.y = 100;
    moon.y = 600;

    for (let sunflower of sunflowers) {
        sunflower.coverTimer = 0;
        sunflower.frost = 0;
    }

    loop();
}