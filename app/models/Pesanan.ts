import { DetailPesanan, type DetailPesananDTO } from './DetailPesanan'
import { Meja, type MejaDTO } from './Meja'
import { hydratePembayaran, type Pembayaran, type PembayaranDTO } from './Pembayaran'

export type StatusPesanan =
  | 'MENUNGGU_PEMBAYARAN'
  | 'BARU_LUNAS'
  | 'DIMASAK'
  | 'SIAP_DIANTAR'
  | 'SELESAI'
  | 'DIBATALKAN'

export interface PesananDTO {
  idPesanan: string
  kodePesanan: string
  meja: MejaDTO
  daftarItem: DetailPesananDTO[]
  total: number
  status: StatusPesanan
  pembayaran: PembayaranDTO
  waktuPesan: string
}

/**
 * Kelas PBO: Pesanan
 * Mewakili satu transaksi order yang terikat pada nomor meja/gazebo (1 kartu = 1 Pesanan).
 */
export class Pesanan {
  idPesanan: string
  kodePesanan: string
  meja: Meja
  daftarItem: DetailPesanan[]
  total: number
  status: StatusPesanan
  pembayaran: Pembayaran
  waktuPesan: string

  constructor(data: PesananDTO) {
    this.idPesanan = data.idPesanan
    this.kodePesanan = data.kodePesanan
    this.meja = new Meja(data.meja)
    this.daftarItem = data.daftarItem.map((d) => new DetailPesanan(d.menu, d.jumlah, d.catatan))
    this.pembayaran = hydratePembayaran(data.pembayaran)
    this.status = data.status
    this.waktuPesan = data.waktuPesan
    this.total = this.hitungTotal()
  }

  tambahItem(item: DetailPesanan): void {
    this.daftarItem.push(item)
    this.hitungTotal()
  }

  hitungTotal(): number {
    this.total = this.daftarItem.reduce((sum, item) => sum + item.hitungSubtotal(), 0)
    this.pembayaran.nominal = this.total
    return this.total
  }

  /**
   * Aturan Pay-First: pesanan hanya bisa masuk dapur (DIMASAK) jika sudah LUNAS.
   */
  bisaDimasak(): boolean {
    return this.pembayaran.statusBayar === 'LUNAS' && this.status === 'BARU_LUNAS'
  }

  ubahStatus(statusBaru: StatusPesanan): void {
    if (statusBaru === 'DIMASAK' && this.pembayaran.statusBayar !== 'LUNAS') {
      throw new Error('Pesanan belum lunas — wajib konfirmasi pembayaran dahulu')
    }
    this.status = statusBaru
  }

  toJSON(): PesananDTO {
    return {
      idPesanan: this.idPesanan,
      kodePesanan: this.kodePesanan,
      meja: this.meja.toJSON(),
      daftarItem: this.daftarItem.map((i) => i.toJSON()),
      total: this.hitungTotal(),
      status: this.status,
      pembayaran: this.pembayaran.toJSON(),
      waktuPesan: this.waktuPesan,
    }
  }
}
