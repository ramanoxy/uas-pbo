export type TipeMeja = 'Meja' | 'Gazebo'
export type StatusMeja = 'Kosong' | 'Terisi'

export interface MejaDTO {
  idMeja: string
  nomorMeja: string
  slug: string
  tipe: TipeMeja
  kodeQR: string
  status: StatusMeja
}

/**
 * Kelas PBO: Meja
 * Menyimpan identitas tiap meja/gazebo untuk tautan QR dan status hunian otomatis.
 */
export class Meja {
  idMeja: string
  nomorMeja: string
  slug: string
  tipe: TipeMeja
  kodeQR: string
  status: StatusMeja

  constructor(data: MejaDTO) {
    this.idMeja = data.idMeja
    this.nomorMeja = data.nomorMeja
    this.slug = data.slug
    this.tipe = data.tipe
    this.kodeQR = data.kodeQR || this.generateQR()
    this.status = data.status
  }

  generateQR(baseUrl = 'https://janti-park.id'): string {
    const cleanBase = baseUrl.replace(/\/$/, '')
    this.kodeQR = `${cleanBase}/order/${this.slug}`
    return this.kodeQR
  }

  getInfoMeja(): string {
    return `${this.nomorMeja} (${this.status})`
  }

  toJSON(): MejaDTO {
    return {
      idMeja: this.idMeja,
      nomorMeja: this.nomorMeja,
      slug: this.slug,
      tipe: this.tipe,
      kodeQR: this.kodeQR,
      status: this.status,
    }
  }
}
