export type KategoriMenu = 'Olahan Ikan' | 'Lauk Pendamping' | 'Minuman' | 'Camilan'

export interface MenuDTO {
  idMenu: string
  nama: string
  kategori: KategoriMenu
  subKategori: string
  deskripsi: string
  harga: number
  stokTersedia: boolean
  porsi: string
  favoritCount: number
  gambar?: string
  visualKey: 'gurame' | 'nila' | 'es-jeruk' | 'kangkung' | 'mendoan' | 'es-teh' | 'lele' | 'sambal'
}

/**
 * Kelas PBO: Menu
 * Mengatur daftar makanan/minuman, harga, dan ketersediaan stok warung.
 */
export class Menu {
  idMenu: string
  nama: string
  kategori: KategoriMenu
  subKategori: string
  deskripsi: string
  harga: number
  stokTersedia: boolean
  porsi: string
  favoritCount: number
  gambar?: string
  visualKey: MenuDTO['visualKey']

  constructor(data: MenuDTO) {
    this.idMenu = data.idMenu
    this.nama = data.nama
    this.kategori = data.kategori
    this.subKategori = data.subKategori
    this.deskripsi = data.deskripsi
    this.harga = data.harga
    this.stokTersedia = data.stokTersedia
    this.porsi = data.porsi
    this.favoritCount = data.favoritCount
    this.gambar = data.gambar
    this.visualKey = data.visualKey
  }

  ubahHarga(hargaBaru: number): void {
    if (hargaBaru < 0) throw new Error('Harga tidak boleh negatif')
    this.harga = hargaBaru
  }

  ubahStok(tersedia: boolean): void {
    this.stokTersedia = tersedia
  }

  toJSON(): MenuDTO {
    return {
      idMenu: this.idMenu,
      nama: this.nama,
      kategori: this.kategori,
      subKategori: this.subKategori,
      deskripsi: this.deskripsi,
      harga: this.harga,
      stokTersedia: this.stokTersedia,
      porsi: this.porsi,
      favoritCount: this.favoritCount,
      gambar: this.gambar,
      visualKey: this.visualKey,
    }
  }
}
