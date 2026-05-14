export interface PubChemAtom {
  atomicNumber: number
  x: number
  y: number
  z: number
}

export interface PubChemBond {
  aid1: number // 1-based atom index
  aid2: number
  order: number
}

export interface PubChemRawData {
  atoms: PubChemAtom[]
  bonds: PubChemBond[]
  iupacName: string
  formula: string
}

type PubChemFaultJson = {
  Fault?: { Code?: string; Message?: string }
}

function mapPubChemHttpError(status: number, json: unknown): Error {
  const fault = (json as PubChemFaultJson)?.Fault
  const detail = fault?.Message ? ` (${fault.Message})` : ''

  if (status === 404) {
    return new Error('분자를 찾을 수 없습니다. 영문명 또는 SMILES를 확인하세요.')
  }
  if (status === 400) {
    return new Error(`요청이 거부되었습니다. SMILES 문법이나 형식을 확인하세요.${detail}`)
  }
  return new Error(`PubChem 서버에 연결할 수 없습니다.${detail}`)
}

async function fetchJson(url: string, init?: RequestInit): Promise<{ status: number; json: unknown }> {
  let res: Response
  try {
    res = await fetch(url, init)
  } catch {
    throw new Error('PubChem 서버에 연결할 수 없습니다.')
  }

  let json: unknown
  try {
    json = await res.json()
  } catch {
    json = null
  }

  if (!res.ok) {
    throw mapPubChemHttpError(res.status, json)
  }

  return { status: res.status, json }
}

export async function fetchByName(name: string): Promise<PubChemRawData> {
  const encoded = encodeURIComponent(name.trim())
  const url = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encoded}/record/JSON?record_type=3d`
  const { json } = await fetchJson(url)
  return parsePubChemResponse(json)
}

/**
 * SMILES 조회는 GET으로 URL에 넣으면 길이·인코딩 문제로 400이 나는 경우가 많습니다.
 * PubChem PUG REST 권장대로 POST + application/x-www-form-urlencoded 로 전송합니다.
 */
export async function fetchBySmiles(smiles: string): Promise<PubChemRawData> {
  const s = smiles.trim()
  if (!s) {
    throw new Error('SMILES가 비어 있습니다.')
  }

  const url = 'https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/smiles/record/JSON?record_type=3d'
  const body = new URLSearchParams({ smiles: s })

  const { json } = await fetchJson(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  })

  return parsePubChemResponse(json)
}

type PubChemJson = {
  PC_Compounds?: Array<{
    atoms?: { element?: number[] }
    coords?: Array<{ conformers?: Array<{ x?: number[]; y?: number[]; z?: number[] }> }>
    bonds?: { aid1?: number[]; aid2?: number[]; order?: number[] }
    props?: Array<{ urn?: { label?: string; name?: string }; value?: { sval?: string } }>
  }>
}

export function parsePubChemResponse(json: unknown): PubChemRawData {
  const data = json as PubChemJson
  const compound = data?.PC_Compounds?.[0]
  if (!compound) {
    throw new Error('분자를 찾을 수 없습니다. 영문명 또는 SMILES를 확인하세요.')
  }

  const atomicNumbers: number[] | undefined = compound?.atoms?.element
  const conf = compound?.coords?.[0]?.conformers?.[0]
  const xs: number[] | undefined = conf?.x
  const ys: number[] | undefined = conf?.y
  const zs: number[] | undefined = conf?.z

  if (!atomicNumbers || !xs || !ys || !zs) {
    throw new Error('이 분자의 3D 구조 데이터가 없습니다.')
  }
  if (atomicNumbers.length === 0 || xs.length !== atomicNumbers.length || ys.length !== atomicNumbers.length || zs.length !== atomicNumbers.length) {
    throw new Error('이 분자의 3D 구조 데이터가 없습니다.')
  }

  const atoms: PubChemAtom[] = atomicNumbers.map((n, i) => ({
    atomicNumber: n,
    x: xs[i],
    y: ys[i],
    z: zs[i],
  }))

  const aid1: number[] | undefined = compound?.bonds?.aid1
  const aid2: number[] | undefined = compound?.bonds?.aid2
  const order: number[] | undefined = compound?.bonds?.order
  if (!aid1 || !aid2 || !order || aid1.length !== aid2.length || aid1.length !== order.length) {
    throw new Error('이 분자의 3D 구조 데이터가 없습니다.')
  }

  const bonds: PubChemBond[] = aid1.map((a, i) => ({
    aid1: a,
    aid2: aid2[i],
    order: order[i],
  }))

  const formula = compound?.props?.find((p) => p?.urn?.label === 'Molecular Formula')?.value?.sval ?? ''
  const iupacName =
    compound?.props?.find((p) => p?.urn?.label === 'IUPAC Name')?.value?.sval ??
    compound?.props?.find((p) => p?.urn?.name === 'IUPAC Name')?.value?.sval ??
    ''

  return {
    atoms,
    bonds,
    iupacName: String(iupacName || '').trim(),
    formula: String(formula || '').trim(),
  }
}

