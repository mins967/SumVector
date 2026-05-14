export interface ElementData {
  symbol: string
  name: string // 영문명
  atomicNumber: number
  electronegativity: number | null // Pauling
  vanDerWaalsRadius: number // Å
  color: string // CPK HEX
  atomicMass: number // amu
}

// Pragmatic dataset:
// - Common elements used by PubChem queries are filled with reasonable values (Pauling EN / CPK-ish colors / VDW radii / atomic masses).
// - For the remaining elements (up to 118), we provide defined placeholders so conversion never crashes.
//   EN is null, color is neutral, vdw radius is a generic 2.0 Å, atomicMass is approximated as atomicNumber.
const COMMON: Record<number, ElementData> = {
  1: { symbol: 'H', name: 'Hydrogen', atomicNumber: 1, electronegativity: 2.2, vanDerWaalsRadius: 1.2, color: '#FFFFFF', atomicMass: 1.008 },
  2: { symbol: 'He', name: 'Helium', atomicNumber: 2, electronegativity: null, vanDerWaalsRadius: 1.4, color: '#D9FFFF', atomicMass: 4.0026 },
  3: { symbol: 'Li', name: 'Lithium', atomicNumber: 3, electronegativity: 0.98, vanDerWaalsRadius: 1.82, color: '#CC80FF', atomicMass: 6.94 },
  4: { symbol: 'Be', name: 'Beryllium', atomicNumber: 4, electronegativity: 1.57, vanDerWaalsRadius: 1.53, color: '#C2FF00', atomicMass: 9.0122 },
  5: { symbol: 'B', name: 'Boron', atomicNumber: 5, electronegativity: 2.04, vanDerWaalsRadius: 1.92, color: '#FFB5B5', atomicMass: 10.81 },
  6: { symbol: 'C', name: 'Carbon', atomicNumber: 6, electronegativity: 2.55, vanDerWaalsRadius: 1.7, color: '#404040', atomicMass: 12.011 },
  7: { symbol: 'N', name: 'Nitrogen', atomicNumber: 7, electronegativity: 3.04, vanDerWaalsRadius: 1.55, color: '#3050F8', atomicMass: 14.007 },
  8: { symbol: 'O', name: 'Oxygen', atomicNumber: 8, electronegativity: 3.44, vanDerWaalsRadius: 1.52, color: '#FF0D0D', atomicMass: 15.999 },
  9: { symbol: 'F', name: 'Fluorine', atomicNumber: 9, electronegativity: 3.98, vanDerWaalsRadius: 1.47, color: '#90E050', atomicMass: 18.998 },
  10: { symbol: 'Ne', name: 'Neon', atomicNumber: 10, electronegativity: null, vanDerWaalsRadius: 1.54, color: '#B3E3F5', atomicMass: 20.18 },
  11: { symbol: 'Na', name: 'Sodium', atomicNumber: 11, electronegativity: 0.93, vanDerWaalsRadius: 2.27, color: '#AB5CF2', atomicMass: 22.99 },
  12: { symbol: 'Mg', name: 'Magnesium', atomicNumber: 12, electronegativity: 1.31, vanDerWaalsRadius: 1.73, color: '#8AFF00', atomicMass: 24.305 },
  13: { symbol: 'Al', name: 'Aluminium', atomicNumber: 13, electronegativity: 1.61, vanDerWaalsRadius: 1.84, color: '#BFA6A6', atomicMass: 26.982 },
  14: { symbol: 'Si', name: 'Silicon', atomicNumber: 14, electronegativity: 1.9, vanDerWaalsRadius: 2.1, color: '#F0C8A0', atomicMass: 28.085 },
  15: { symbol: 'P', name: 'Phosphorus', atomicNumber: 15, electronegativity: 2.19, vanDerWaalsRadius: 1.8, color: '#FF8000', atomicMass: 30.974 },
  16: { symbol: 'S', name: 'Sulfur', atomicNumber: 16, electronegativity: 2.58, vanDerWaalsRadius: 1.8, color: '#FFFF30', atomicMass: 32.06 },
  17: { symbol: 'Cl', name: 'Chlorine', atomicNumber: 17, electronegativity: 3.16, vanDerWaalsRadius: 1.75, color: '#1FF01F', atomicMass: 35.45 },
  18: { symbol: 'Ar', name: 'Argon', atomicNumber: 18, electronegativity: null, vanDerWaalsRadius: 1.88, color: '#80D1E3', atomicMass: 39.948 },
  19: { symbol: 'K', name: 'Potassium', atomicNumber: 19, electronegativity: 0.82, vanDerWaalsRadius: 2.75, color: '#8F40D4', atomicMass: 39.098 },
  20: { symbol: 'Ca', name: 'Calcium', atomicNumber: 20, electronegativity: 1.0, vanDerWaalsRadius: 2.31, color: '#3DFF00', atomicMass: 40.078 },
  26: { symbol: 'Fe', name: 'Iron', atomicNumber: 26, electronegativity: 1.83, vanDerWaalsRadius: 2.0, color: '#E06633', atomicMass: 55.845 },
  29: { symbol: 'Cu', name: 'Copper', atomicNumber: 29, electronegativity: 1.9, vanDerWaalsRadius: 2.0, color: '#C88033', atomicMass: 63.546 },
  35: { symbol: 'Br', name: 'Bromine', atomicNumber: 35, electronegativity: 2.96, vanDerWaalsRadius: 1.85, color: '#A62929', atomicMass: 79.904 },
  53: { symbol: 'I', name: 'Iodine', atomicNumber: 53, electronegativity: 2.66, vanDerWaalsRadius: 1.98, color: '#940094', atomicMass: 126.904 },
}

function placeholder(n: number, symbol: string, name: string): ElementData {
  return {
    symbol,
    name,
    atomicNumber: n,
    electronegativity: null,
    vanDerWaalsRadius: 2.0,
    color: '#B0B0B0',
    atomicMass: n,
  }
}

// Symbols/names up to 118 (for completeness). Values for non-common elements fall back to placeholders.
const SYMBOLS: Array<[string, string]> = [
  ['H', 'Hydrogen'],
  ['He', 'Helium'],
  ['Li', 'Lithium'],
  ['Be', 'Beryllium'],
  ['B', 'Boron'],
  ['C', 'Carbon'],
  ['N', 'Nitrogen'],
  ['O', 'Oxygen'],
  ['F', 'Fluorine'],
  ['Ne', 'Neon'],
  ['Na', 'Sodium'],
  ['Mg', 'Magnesium'],
  ['Al', 'Aluminium'],
  ['Si', 'Silicon'],
  ['P', 'Phosphorus'],
  ['S', 'Sulfur'],
  ['Cl', 'Chlorine'],
  ['Ar', 'Argon'],
  ['K', 'Potassium'],
  ['Ca', 'Calcium'],
  ['Sc', 'Scandium'],
  ['Ti', 'Titanium'],
  ['V', 'Vanadium'],
  ['Cr', 'Chromium'],
  ['Mn', 'Manganese'],
  ['Fe', 'Iron'],
  ['Co', 'Cobalt'],
  ['Ni', 'Nickel'],
  ['Cu', 'Copper'],
  ['Zn', 'Zinc'],
  ['Ga', 'Gallium'],
  ['Ge', 'Germanium'],
  ['As', 'Arsenic'],
  ['Se', 'Selenium'],
  ['Br', 'Bromine'],
  ['Kr', 'Krypton'],
  ['Rb', 'Rubidium'],
  ['Sr', 'Strontium'],
  ['Y', 'Yttrium'],
  ['Zr', 'Zirconium'],
  ['Nb', 'Niobium'],
  ['Mo', 'Molybdenum'],
  ['Tc', 'Technetium'],
  ['Ru', 'Ruthenium'],
  ['Rh', 'Rhodium'],
  ['Pd', 'Palladium'],
  ['Ag', 'Silver'],
  ['Cd', 'Cadmium'],
  ['In', 'Indium'],
  ['Sn', 'Tin'],
  ['Sb', 'Antimony'],
  ['Te', 'Tellurium'],
  ['I', 'Iodine'],
  ['Xe', 'Xenon'],
  ['Cs', 'Caesium'],
  ['Ba', 'Barium'],
  ['La', 'Lanthanum'],
  ['Ce', 'Cerium'],
  ['Pr', 'Praseodymium'],
  ['Nd', 'Neodymium'],
  ['Pm', 'Promethium'],
  ['Sm', 'Samarium'],
  ['Eu', 'Europium'],
  ['Gd', 'Gadolinium'],
  ['Tb', 'Terbium'],
  ['Dy', 'Dysprosium'],
  ['Ho', 'Holmium'],
  ['Er', 'Erbium'],
  ['Tm', 'Thulium'],
  ['Yb', 'Ytterbium'],
  ['Lu', 'Lutetium'],
  ['Hf', 'Hafnium'],
  ['Ta', 'Tantalum'],
  ['W', 'Tungsten'],
  ['Re', 'Rhenium'],
  ['Os', 'Osmium'],
  ['Ir', 'Iridium'],
  ['Pt', 'Platinum'],
  ['Au', 'Gold'],
  ['Hg', 'Mercury'],
  ['Tl', 'Thallium'],
  ['Pb', 'Lead'],
  ['Bi', 'Bismuth'],
  ['Po', 'Polonium'],
  ['At', 'Astatine'],
  ['Rn', 'Radon'],
  ['Fr', 'Francium'],
  ['Ra', 'Radium'],
  ['Ac', 'Actinium'],
  ['Th', 'Thorium'],
  ['Pa', 'Protactinium'],
  ['U', 'Uranium'],
  ['Np', 'Neptunium'],
  ['Pu', 'Plutonium'],
  ['Am', 'Americium'],
  ['Cm', 'Curium'],
  ['Bk', 'Berkelium'],
  ['Cf', 'Californium'],
  ['Es', 'Einsteinium'],
  ['Fm', 'Fermium'],
  ['Md', 'Mendelevium'],
  ['No', 'Nobelium'],
  ['Lr', 'Lawrencium'],
  ['Rf', 'Rutherfordium'],
  ['Db', 'Dubnium'],
  ['Sg', 'Seaborgium'],
  ['Bh', 'Bohrium'],
  ['Hs', 'Hassium'],
  ['Mt', 'Meitnerium'],
  ['Ds', 'Darmstadtium'],
  ['Rg', 'Roentgenium'],
  ['Cn', 'Copernicium'],
  ['Nh', 'Nihonium'],
  ['Fl', 'Flerovium'],
  ['Mc', 'Moscovium'],
  ['Lv', 'Livermorium'],
  ['Ts', 'Tennessine'],
  ['Og', 'Oganesson'],
]

export const ELEMENT_DATA: Record<number, ElementData> = (() => {
  const out: Record<number, ElementData> = {}
  for (let i = 1; i <= 118; i++) {
    const [sym, nm] = SYMBOLS[i - 1] ?? [`E${i}`, `Element ${i}`]
    out[i] = COMMON[i] ?? placeholder(i, sym, nm)
  }
  return out
})()

export function getElementBySymbol(symbol: string): ElementData | undefined {
  const s = symbol.trim()
  const found = Object.values(ELEMENT_DATA).find((e) => e.symbol === s)
  return found
}

