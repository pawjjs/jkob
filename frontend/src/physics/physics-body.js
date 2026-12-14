// Obiekt w świecie, który ma swoja pozycje i predkosc - np. karaluch, rakieta, etc.
// ta klasa zarzadza tylko swoimi predkosciami, pozycjami na podstawie predkosci zarzadza physics-world.js
// wszystkie bounding boxy do kolizji sa prostokatami gdzie punkty x,y sa w lewym gornym rogu
export class PhysicsBody {
    constructor(id, x, y, w, h, vx = 0, vy = 0, onGround = false, moveSpeed = 300, jumpSpeed = 650, gravity = 1800, maxClimb = 15) {
        this.id = id;
        this.x = x;
        this.y = y;
        this.w = w;
        this.h = h;
        this.vx = vx;
        this.vy = vy;
        this.onGround = onGround;
        this.moveSpeed = moveSpeed;
        this.jumpSpeed = jumpSpeed;
        this.gravity = gravity;
        this.maxClimb = maxClimb;
        this.input = {left: false, right: false, jump: false}
    }

    applyInput(dt) {
        const {left, right, jump} = this.input;
        if (this.onGround) {
            this.vx = 0
        }
        if (left) this.vx = -this.moveSpeed;
        if (right) this.vx = this.moveSpeed;
        if (jump && this.onGround) {
            this.vy = -this.jumpSpeed;
            this.onGround = false;
        }   

        this.vy = this.vy + this.gravity * dt;
    }
}