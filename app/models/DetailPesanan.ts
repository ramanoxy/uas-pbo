import { Menu, type MenuDTO } from './Menu'

export interface DetailPesananDTO {
  menu: MenuDTO
  jumlah: number
  catatan: string
  subtotal: number
}

/**
 * Kelas PBO: DetailPesanan
 * Menyimpan rincian tiap menu, jumlah porsi, catatan khusus pembeli, dan subtotal.
 */
export class DetailPesanan {
  menu: Menu
  jumlah: number
  catatan: string
  subtotal: number

  constructor(menu: Menu | MenuDTO, jumlah: number, catatan = '') {
    this.menu = menu instanceof Menu ? menu : new Menu(menu)
    this.jumlah = Math.max(1, jumlah)
    this.catatan = catatan.trim()
    this.subtotal = this.hitungSubtotal()
  }

  hitungSubtotal(): number {
    this.subtotal = this.menu.harga * this.jumlah
    return this.subtotal
  }

  toJSON(): DetailPesananDTO {
    return {
      menu: this.menu.toJSON(),
      jumlah: this.jumlah,
      catatan: this.catatan,
      subtotal: this.hitungSubtotal(),
    }
  }
}
