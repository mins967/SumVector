"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.molecules = void 0;
const EN = {
    H: 2.2,
    C: 2.55,
    N: 3.04,
    O: 3.44,
    F: 3.98,
    S: 2.58,
    Cl: 3.16,
    B: 2.04,
};
const CPK = {
    H: '#FFFFFF',
    C: '#404040',
    N: '#3050F8',
    O: '#FF0D0D',
    F: '#90E050',
    S: '#FFFF30',
    Cl: '#1FF01F',
    B: '#FFB5B5',
};
// van der Waals radii (Å), typical reference values
const VDW = {
    H: 1.2,
    C: 1.7,
    N: 1.55,
    O: 1.52,
    F: 1.47,
    S: 1.8,
    Cl: 1.75,
    B: 1.92,
};
function atom(id, element, position) {
    return {
        id,
        element,
        position,
        electronegativity: EN[element],
        color: CPK[element],
        radius: VDW[element],
    };
}
function bond(id, from, to, bondDipoleMagnitude) {
    return { id, from, to, bondDipoleMagnitude };
}
// Geometry notes:
// - Coordinates are built from typical experimental bond lengths/angles (approx.).
// - Orientation is arbitrary; only relative geometry matters for vector sums.
exports.molecules = [
    {
        id: 'water',
        name: 'Water',
        formula: 'H₂O',
        // O–H = 0.958 Å, ∠HOH = 104.45°
        atoms: [
            atom('O1', 'O', { x: 0, y: 0, z: 0 }),
            atom('H1', 'H', { x: 0.758, y: 0, z: 0.586 }),
            atom('H2', 'H', { x: -0.758, y: 0, z: 0.586 }),
        ],
        bonds: [bond('b1', 'H1', 'O1', 1.51), bond('b2', 'H2', 'O1', 1.51)],
        experimentalDipole: 1.85,
    },
    {
        id: 'ammonia',
        name: 'Ammonia',
        formula: 'NH₃',
        // N–H = 1.012 Å, ∠HNH ≈ 107°
        atoms: [
            atom('N1', 'N', { x: 0, y: 0, z: 0 }),
            atom('H1', 'H', { x: 0.938, y: 0, z: -0.38 }),
            atom('H2', 'H', { x: -0.469, y: 0.812, z: -0.38 }),
            atom('H3', 'H', { x: -0.469, y: -0.812, z: -0.38 }),
        ],
        bonds: [
            bond('b1', 'N1', 'H1', 1.31),
            bond('b2', 'N1', 'H2', 1.31),
            bond('b3', 'N1', 'H3', 1.31),
        ],
        experimentalDipole: 1.47,
    },
    {
        id: 'co2',
        name: 'Carbon dioxide',
        formula: 'CO₂',
        // C=O = 1.16 Å, linear
        atoms: [
            atom('C1', 'C', { x: 0, y: 0, z: 0 }),
            atom('O1', 'O', { x: 0, y: 0, z: 1.16 }),
            atom('O2', 'O', { x: 0, y: 0, z: -1.16 }),
        ],
        bonds: [bond('b1', 'C1', 'O1', 2.3), bond('b2', 'C1', 'O2', 2.3)],
        experimentalDipole: 0,
    },
    {
        id: 'methane',
        name: 'Methane',
        formula: 'CH₄',
        // C–H = 1.09 Å, tetrahedral
        atoms: [
            atom('C1', 'C', { x: 0, y: 0, z: 0 }),
            atom('H1', 'H', { x: 0.629, y: 0.629, z: 0.629 }),
            atom('H2', 'H', { x: -0.629, y: -0.629, z: 0.629 }),
            atom('H3', 'H', { x: -0.629, y: 0.629, z: -0.629 }),
            atom('H4', 'H', { x: 0.629, y: -0.629, z: -0.629 }),
        ],
        bonds: [
            bond('b1', 'C1', 'H1', 0.3),
            bond('b2', 'C1', 'H2', 0.3),
            bond('b3', 'C1', 'H3', 0.3),
            bond('b4', 'C1', 'H4', 0.3),
        ],
        experimentalDipole: 0,
    },
    {
        id: 'hf',
        name: 'Hydrogen fluoride',
        formula: 'HF',
        // H–F = 0.917 Å
        atoms: [atom('H1', 'H', { x: 0, y: 0, z: 0 }), atom('F1', 'F', { x: 0, y: 0, z: 0.917 })],
        bonds: [bond('b1', 'H1', 'F1', 1.82)],
        experimentalDipole: 1.82,
    },
    {
        id: 'so2',
        name: 'Sulfur dioxide',
        formula: 'SO₂',
        // S=O ≈ 1.43 Å, ∠OSO ≈ 119.5°
        atoms: [
            atom('S1', 'S', { x: 0, y: 0, z: 0 }),
            atom('O1', 'O', { x: 1.234, y: 0, z: 0.722 }),
            atom('O2', 'O', { x: -1.234, y: 0, z: 0.722 }),
        ],
        bonds: [bond('b1', 'S1', 'O1', 3.0), bond('b2', 'S1', 'O2', 3.0)],
        experimentalDipole: 1.63,
    },
    {
        id: 'bf3',
        name: 'Boron trifluoride',
        formula: 'BF₃',
        // B–F ≈ 1.30 Å, trigonal planar
        atoms: [
            atom('B1', 'B', { x: 0, y: 0, z: 0 }),
            atom('F1', 'F', { x: 1.3, y: 0, z: 0 }),
            atom('F2', 'F', { x: -0.65, y: 1.126, z: 0 }),
            atom('F3', 'F', { x: -0.65, y: -1.126, z: 0 }),
        ],
        bonds: [
            bond('b1', 'B1', 'F1', 1.57),
            bond('b2', 'B1', 'F2', 1.57),
            bond('b3', 'B1', 'F3', 1.57),
        ],
        experimentalDipole: 0,
    },
    {
        id: 'ch3cl',
        name: 'Chloromethane',
        formula: 'CH₃Cl',
        // C–H = 1.09 Å, C–Cl ≈ 1.78 Å, tetrahedral around carbon
        atoms: [
            atom('C1', 'C', { x: 0, y: 0, z: 0 }),
            atom('Cl1', 'Cl', { x: 1.027, y: 1.027, z: 1.027 }),
            atom('H1', 'H', { x: -0.629, y: -0.629, z: 0.629 }),
            atom('H2', 'H', { x: -0.629, y: 0.629, z: -0.629 }),
            atom('H3', 'H', { x: 0.629, y: -0.629, z: -0.629 }),
        ],
        bonds: [
            bond('b1', 'C1', 'Cl1', 1.87),
            bond('b2', 'C1', 'H1', 0.3),
            bond('b3', 'C1', 'H2', 0.3),
            bond('b4', 'C1', 'H3', 0.3),
        ],
        experimentalDipole: 1.87,
    },
];
