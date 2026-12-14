// temporary plik do testowania
import { PhysicsBody } from "./physics-body.js";
import { PhysicsWorld } from "./physics-world.js";

let body = new PhysicsBody(0, 0, 0, 32, 32, 0, 0, 0, 300, 600, 1000, 15);
let world = new PhysicsWorld(4000, 4000);
let averageDt = 0.033
// logBody(physObj) {
//     console.log("Pozycja: " )
// }

world.add(body);
console.log(body);
for (let i = 0; i<10; i++) {
    world.stepObject(body, averageDt)
}
console.log(body);