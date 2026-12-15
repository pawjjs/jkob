// Obiekt w świecie, który ma swoja pozycje i predkosc - np. karaluch, rakieta, etc.
// ta klasa zarzadza tylko swoimi predkosciami, pozycjami na podstawie predkosci zarzadza physics-world.js
// wszystkie bounding boxy do kolizji sa prostokatami gdzie punkty x,y sa w lewym gornym rogu
import { Vector } from "./physics-math.js";

export class PhysicsBody {
    constructor(id, x, y, w, h, vx = 0, vy = 0, onGround = false, moveSpeed = 100, gravity = 1600, maxClimb = 2) {
        this.id = id;
        this.x = x;
        this.y = y;
        this.w = w;
        this.h = h;
        this.vx = vx;
        this.vy = vy;
        this.onGround = onGround;
        this.moveSpeed = moveSpeed;
        this.gravity = gravity;
        this.maxClimb = maxClimb;
        this.input = {left: false, right: false}
    }

    applyInput(dt) {
        const {left, right} = this.input;
        if (this.onGround) {
            this.vx = 0
            if (left) this.vx = -this.moveSpeed;
            if (right) this.vx = this.moveSpeed;
        }
    }
    
    applyGravity(dt) {
        this.vy = this.vy + this.gravity * dt
    }

    // dodaje predkosc w kierunku wektora
    // (strength 400-600 dla skoku gracza spoko wartosci)
    addVelocity(vector, strength) {
        let vec = vector.normalized().scaled(strength)
        this.vx += vec.x;
        this.vy += vec.y;
        this.onGround = false;
    }
}