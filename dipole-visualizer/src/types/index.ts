export interface Vector3D {
  x: number
  y: number
  z: number
}

export interface Atom {
  id: string
  element: string
  position: Vector3D // 단위: Å
  electronegativity: number
  color: string // HEX, CPK 표준
  radius: number // van der Waals 반지름 (Å)
}

export interface Bond {
  id: string
  from: string // atom id
  to: string // atom id
  bondDipoleMagnitude: number // 결합 쌍극자 크기 (Debye)
  /** 1=단일, 2=이중, 3=삼중. 생략 시 1 */
  order?: number
}

export interface Molecule {
  id: string
  name: string
  formula: string
  description: string
  atoms: Atom[]
  bonds: Bond[]
  experimentalDipole?: number // 실험값 (Debye), 없으면 undefined
}

export interface BondDipoleResult {
  bondId: string
  fromAtom: string
  toAtom: string
  vector: Vector3D // 방향 포함한 쌍극자 벡터
  magnitude: number
}

export interface DipoleCalculationResult {
  bondDipoles: BondDipoleResult[]
  totalVector: Vector3D
  magnitude: number
  unit: 'Debye'
  experimentalDipole?: number
  error?: number // 실험값과 오차 %
}

