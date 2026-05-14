"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addVectors = addVectors;
exports.scaleVector = scaleVector;
exports.magnitude = magnitude;
exports.normalize = normalize;
exports.calcCenterOfMass = calcCenterOfMass;
exports.calcBondDipoleVector = calcBondDipoleVector;
exports.calculateMolecularDipole = calculateMolecularDipole;
const molecules_1 = require("../data/molecules");
function addVectors(a, b) {
    return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z };
}
function scaleVector(v, scalar) {
    return { x: v.x * scalar, y: v.y * scalar, z: v.z * scalar };
}
function magnitude(v) {
    return Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
}
function normalize(v) {
    const m = magnitude(v);
    if (m === 0)
        return { x: 0, y: 0, z: 0 };
    return scaleVector(v, 1 / m);
}
const ATOMIC_MASS = {
    H: 1.008,
    C: 12.011,
    N: 14.007,
    O: 15.999,
    F: 18.998,
    S: 32.06,
    Cl: 35.45,
    B: 10.81,
};
function calcCenterOfMass(atoms) {
    let totalMass = 0;
    let acc = { x: 0, y: 0, z: 0 };
    for (const a of atoms) {
        const m = ATOMIC_MASS[a.element] ?? 0;
        totalMass += m;
        acc = addVectors(acc, scaleVector(a.position, m));
    }
    if (totalMass === 0)
        return { x: 0, y: 0, z: 0 };
    return scaleVector(acc, 1 / totalMass);
}
function getAtom(atoms, id) {
    const a = atoms.find((x) => x.id === id);
    if (!a)
        throw new Error(`Atom not found: ${id}`);
    return a;
}
function calcBondDipoleVector(bond, atoms) {
    const a1 = getAtom(atoms, bond.from);
    const a2 = getAtom(atoms, bond.to);
    // δ+ → δ- (lower electronegativity → higher electronegativity)
    const from = a1.electronegativity <= a2.electronegativity ? a1 : a2;
    const to = from === a1 ? a2 : a1;
    const raw = {
        x: to.position.x - from.position.x,
        y: to.position.y - from.position.y,
        z: to.position.z - from.position.z,
    };
    const dir = normalize(raw);
    const vec = scaleVector(dir, bond.bondDipoleMagnitude);
    return {
        bondId: bond.id,
        fromAtom: from.id,
        toAtom: to.id,
        vector: vec,
        magnitude: bond.bondDipoleMagnitude,
    };
}
function calculateMolecularDipole(molecule) {
    const bondDipoles = molecule.bonds.map((b) => calcBondDipoleVector(b, molecule.atoms));
    const totalVector = bondDipoles.reduce((acc, bd) => addVectors(acc, bd.vector), { x: 0, y: 0, z: 0 });
    const mag = magnitude(totalVector);
    const experimentalDipole = molecule.experimentalDipole;
    const error = experimentalDipole !== undefined && experimentalDipole > 0
        ? (Math.abs(mag - experimentalDipole) / experimentalDipole) * 100
        : undefined;
    return {
        bondDipoles,
        totalVector,
        magnitude: mag,
        unit: 'Debye',
        experimentalDipole,
        error,
    };
}
// ---- Verification (console) ----
const testMolecules = ['water', 'co2', 'nh3', 'hf'];
testMolecules.forEach((id) => {
    const mol = molecules_1.molecules.find((m) => m.id === id);
    const result = calculateMolecularDipole(mol);
    const err = result.error !== undefined ? ` | 실험값 오차: ${result.error.toFixed(1)}%` : '';
    // eslint-disable-next-line no-console
    console.log(`${mol.formula}: |μ| = ${result.magnitude.toFixed(2)} D${err}`);
});
