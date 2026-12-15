// wektor predkosci, klasa pomocnicza
export class Vector {
    constructor(x, y) {
        this.x = x;
        this.y = y;
    }

    normalized() {
        let len = this.getLength();
        return new Vector(this.x/len, this.y/len);
    }

    getLength() {
        return Math.sqrt(this.x * this.x + this.y * this.y);
    }

    scaled(scalar) {
        return new Vector(this.x*scalar, this.y*scalar);
    }
}