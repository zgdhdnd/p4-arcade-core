export const BOARD_SIZE = 10;
export const FLEET = [
    { name: 'carrier', size: 5 },
    { name: 'battleship', size: 4 },
    { name: 'cruiser', size: 3 },
    { name: 'submarine', size: 3 },
    { name: 'destroyer', size: 2 }
];
function inBounds(x, y) {
    return Number.isInteger(x) && Number.isInteger(y) && x >= 0 && x < BOARD_SIZE && y >= 0 && y < BOARD_SIZE;
}
export function shipCells(ship) {
    return Array.from({ length: ship.size }, (_, i) => ship.horizontal ? [ship.x + i, ship.y] : [ship.x, ship.y + i]);
}
export function shipAt(board, x, y) {
    return board.ships.find((ship) => shipCells(ship).some(([cx, cy]) => cx === x && cy === y));
}
export function canPlaceShip(ships, ship) {
    const cells = shipCells(ship);
    if (!cells.every(([x, y]) => inBounds(x, y)))
        return false;
    const taken = new Set(ships
        .filter((other) => other.name !== ship.name)
        .flatMap(shipCells)
        .map(([x, y]) => `${x},${y}`));
    return cells.every(([x, y]) => !taken.has(`${x},${y}`));
}
export function isValidFleet(ships) {
    if (!Array.isArray(ships) || ships.length !== FLEET.length)
        return false;
    return FLEET.every(({ name, size }) => {
        const matches = ships.filter((ship) => ship.name === name);
        return matches.length === 1 && matches[0].size === size && canPlaceShip(ships, matches[0]);
    });
}
export function createRandomBoard(random = Math.random) {
    const ships = [];
    for (const { name, size } of FLEET) {
        for (let attempt = 0;; attempt++) {
            if (attempt === 1000)
                throw new Error('Could not place the fleet; is `random` returning varied numbers?');
            const horizontal = random() < 0.5;
            const ship = {
                name,
                size,
                horizontal,
                x: Math.floor(random() * (horizontal ? BOARD_SIZE - size + 1 : BOARD_SIZE)),
                y: Math.floor(random() * (horizontal ? BOARD_SIZE : BOARD_SIZE - size + 1))
            };
            if (canPlaceShip(ships, ship)) {
                ships.push(ship);
                break;
            }
        }
    }
    return { ships, shots: [] };
}
export function isValidShot(board, x, y) {
    return inBounds(x, y) && !board.shots.some((shot) => shot.x === x && shot.y === y);
}
export function updateBoard(board, x, y) {
    if (!isValidShot(board, x, y))
        throw new RangeError(`Invalid shot at (${x}, ${y})`);
    const hit = shipAt(board, x, y) !== undefined;
    return {
        ships: board.ships.map((ship) => ({ ...ship })),
        shots: [...board.shots, { x, y, hit }]
    };
}
export function isSunk(board, ship) {
    return shipCells(ship).every(([x, y]) => board.shots.some((shot) => shot.x === x && shot.y === y));
}
export function isGameComplete(board) {
    return board.ships.length > 0 && board.ships.every((ship) => isSunk(board, ship));
}
export function opponentView(board) {
    return {
        ships: board.ships.filter((ship) => isSunk(board, ship)).map((ship) => ({ ...ship })),
        shots: board.shots.map((shot) => ({ ...shot }))
    };
}
