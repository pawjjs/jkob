// zarzadza obiektami fizycznymi w swiecie
export class PhysicsWorld {
    constructor(width, height, mapData = new Uint8Array(width * height)) {
        this.width = width;
        this.height = height;
        // info o terenie mapy 1 - teren, 0 - brak terenu
        // tablica dwuwymiarowa o rozmiarze pikseli obrazu mapy
        // moze byc zbudowana na podstawie informacji o przezroczystosci obrazu, lub bitmapy.
        this.mapData = mapData;
        this.objects = new Map(); // id -> PhysicsObject
    }

    add(physObj) {this.objects.set(physObj.id, physObj); }
    remove(objId) {this.objects.delete(objId); }

    removeTerrain(x, y) {
        this.mapData[y * this.width + x] = 0;
    }

    isSolid(x, y) {
        // boki i dol mapy sa solidne
        if (x < 0 || x >= this.width || y >= this.height) return true;
        // gora mapy nie jest
        if (y < 0) return false;
        return this.mapData[y * this.width + x] === 1;
    }

    isColliding(x, y, w, h) {
        const right = Math.ceil(x + w)
        const bottom = Math.ceil(y + h);
        for (let py = Math.floor(y); py < bottom; py++) {
            for (let px = Math.floor(x); px < right; px++) {
                if (this.isSolid(px, py)) return true;
            }
        }
        return false;
    }

    step(dt) {
        for (const physObj of this.objects.values()) this.stepObject(physObj, dt);
    }

    stepObject(physObj, dt) {
        physObj.applyInput(dt);
        physObj.applyGravity(dt);
        this.moveObject(physObj, dt);
    }

    removePointsInRadius(centerX, centerY, radius) {
        let currentX = centerX - radius;
        let currentY = centerY - radius;

        for (let i = 0; i<2*radius; i++) {
            currentX = currentX + i;
            for (let j = 0; j<2*radius; j++) {
                currentY = currentY + j;

                let distX = centerX - currentX;
                let distY = centerY - currentY;
                let dist = Math.sqrt(distX*distX + distY*distY);

                if (dist <= radius) {

                }
            }
        }
    }

    moveObject(physObj, dt) {
        const wasOnGround = physObj.onGround;
        // Ile obiekt chce sie poruszyc w danym kierunku
        // predkosc * czas daje dystans
        const dx = physObj.vx * dt;
        const dy = physObj.vy * dt;

        // Rozdzielenie ruchu na kroki po 1px zeby nie przeskakiwac terenu przy duzej predkosci
        // nie wiem na ile to jest dobre rozwiazanie przy multiplayerze
        const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));

        // dystans pokonany w 1 kroku
        let sx = dx/steps;
        let sy = dy/steps;

        for (let i = 0; i < steps; i++) {
            if (sx !== 0) {
                let new_x = physObj.x + sx;
                // jesli nie moze sie ruszyc w bok
                if (this.isColliding(new_x, physObj.y, physObj.w, physObj.h)) {
                    // pochylenie podlogi w gore
                    if (physObj.onGround) {
                        let climbHeight = 0;
                        for (let j = 1; j <= physObj.maxClimb; j++) {
                            climbHeight = j;
                            if (!this.isColliding(new_x, physObj.y - climbHeight, physObj.w, physObj.h)) {
                                physObj.x = new_x;
                                physObj.y = physObj.y - climbHeight;
                                break;
                            }
                        }
                    }
                    new_x = physObj.x;
                }
                // pochylenie podlogi w dol
                else {
                    if (physObj.onGround && physObj.vy >= 0 && !this.isColliding(new_x, physObj.y + 1, physObj.w, physObj.h)) {
                        physObj.onGround = false;
                        for (let j = 1; j <= physObj.maxClimb; j++) {
                            let stickHeight = j;
                            if (this.isColliding(new_x, physObj.y + stickHeight, physObj.w, physObj.h)) {
                                physObj.y = physObj.y + stickHeight-1;
                                physObj.onGround = true;
                                break;
                            }
                        }
                    }
                }
                physObj.x = new_x;
            }
            if (sy !== 0) {
                let new_y = physObj.y + sy;
                if (this.isColliding(physObj.x, new_y, physObj.w, physObj.h)) {
                    physObj.vy = 0;
                    new_y = physObj.y;
                    if (sy > 0) {
                        physObj.onGround = true;
                    }
                }
                physObj.y = new_y;
            }
        }
    }
}