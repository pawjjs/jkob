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

    step(dt) {
        for (const physObj of this.objects.values()) this.stepObject(physObj, dt)
    }

    stepObject(physObj, dt) {
        physObj.applyInput(dt)
        this.moveObject(physObj, dt); // todo
    }
}