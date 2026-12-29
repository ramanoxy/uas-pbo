export type MetodePembayaran = 'KASIR' | 'QRIS' | 'MIDTRANS'
export type StatusBayar = 'BELUM_BAYAR' | 'LUNAS' | 'KEDALUWARSA' | 'DIBATALKAN'

export interface PembayaranDTO {
  idTransaksi: string
  nominal: number
  metode: MetodePembayaran
  statusBayar: StatusBayar
  kodeBayar?: string
  qrisPayload?: string
  expiredAt?: number
  snapToken?: string
  redirectUrl?: string
  midtransChannel?: string
  midtransMode?: 'SANDBOX_API' | 'SIMULASI_LOKAL'
}

export interface HasilProsesBayar {
  instruksi: string
  kodeReferensi: string
  otomatisTerkonfirmasi: boolean
}

/**
 * Kelas Induk Abstrak PBO: Pembayaran
 * Menerapkan pewarisan (inheritance) dan polimorfisme (polymorphism)
 * untuk PembayaranKasir dan PembayaranQRIS.
 */
export abstract class Pembayaran {
  idTransaksi: string
  nominal: number
  metode: MetodePembayaran
  statusBayar: StatusBayar

  constructor(
    idTransaksi: string,
    nominal: number,
    metode: MetodePembayaran,
    statusBayar: StatusBayar = 'BELUM_BAYAR'
  ) {
    this.idTransaksi = idTransaksi
    this.nominal = nominal
    this.metode = metode
    this.statusBayar = statusBayar
  }

  abstract prosesBayar(): HasilProsesBayar

  verifikasiStatus(): StatusBayar {
    return this.statusBayar
  }

  konfirmasiLunas(): void {
    this.statusBayar = 'LUNAS'
  }

  batalkan(): void {
    this.statusBayar = 'DIBATALKAN'
  }

  abstract toJSON(): PembayaranDTO
}

/**
 * Kelas Turunan PBO: PembayaranKasir
 * Menghasilkan kode bayar untuk dikonfirmasi manual (1-klik) oleh kasir.
 */
export class PembayaranKasir extends Pembayaran {
  kodeBayar: string

  constructor(
    idTransaksi: string,
    nominal: number,
    kodeBayar: string,
    statusBayar: StatusBayar = 'BELUM_BAYAR'
  ) {
    super(idTransaksi, nominal, 'KASIR', statusBayar)
    this.kodeBayar = kodeBayar
  }

  override prosesBayar(): HasilProsesBayar {
    return {
      instruksi:
        'Tunjukkan kode pesanan ini ke kasir untuk membayar tunai. Pesanan langsung dimasak setelah kasir konfirmasi lunas.',
      kodeReferensi: this.kodeBayar,
      otomatisTerkonfirmasi: false,
    }
  }

  override toJSON(): PembayaranDTO {
    return {
      idTransaksi: this.idTransaksi,
      nominal: this.nominal,
      metode: this.metode,
      statusBayar: this.statusBayar,
      kodeBayar: this.kodeBayar,
    }
  }
}

/**
 * Kelas Turunan PBO: PembayaranQRIS
 * Membuat payload QRIS dinamis sesuai total tagihan dengan batas waktu dan konfirmasi otomatis.
 */
export class PembayaranQRIS extends Pembayaran {
  qrisPayload: string
  expiredAt: number

  constructor(
    idTransaksi: string,
    nominal: number,
    qrisPayload?: string,
    statusBayar: StatusBayar = 'BELUM_BAYAR',
    expiredAt?: number
  ) {
    super(idTransaksi, nominal, 'QRIS', statusBayar)
    this.qrisPayload =
      qrisPayload || `00020101021226580014ID.JANTIPARK.QRIS0118${idTransaksi}5406${nominal}5802ID`
    this.expiredAt = expiredAt ?? Date.now() + 10 * 60 * 1000
  }

  override prosesBayar(): HasilProsesBayar {
    return {
      instruksi:
        'Scan QRIS dinamis dengan m-Banking, GoPay, OVO, DANA, atau ShopeePay. Status pembayaran otomatis terkonfirmasi.',
      kodeReferensi: this.qrisPayload,
      otomatisTerkonfirmasi: true,
    }
  }

  override verifikasiStatus(): StatusBayar {
    if (this.statusBayar === 'BELUM_BAYAR' && Date.now() > this.expiredAt) {
      this.statusBayar = 'KEDALUWARSA'
    }
    return this.statusBayar
  }

  buatQRBaru(): void {
    this.statusBayar = 'BELUM_BAYAR'
    this.expiredAt = Date.now() + 10 * 60 * 1000
    this.qrisPayload = `00020101021226580014ID.JANTIPARK.QRIS0118${this.idTransaksi}-${Date.now()}5406${this.nominal}5802ID`
  }

  override toJSON(): PembayaranDTO {
    return {
      idTransaksi: this.idTransaksi,
      nominal: this.nominal,
      metode: this.metode,
      statusBayar: this.statusBayar,
      qrisPayload: this.qrisPayload,
      expiredAt: this.expiredAt,
    }
  }
}

/**
 * Kelas Turunan PBO: PembayaranMidtrans
 * Integrasi Midtrans Snap (Sandbox API / Simulasi Lokal) dengan berbagai channel pembayaran
 * seperti GoPay, QRIS, Virtual Account (BCA/BNI/BRI), dan Kartu Kredit.
 */
export class PembayaranMidtrans extends Pembayaran {
  snapToken?: string
  redirectUrl?: string
  midtransChannel?: string
  midtransMode: 'SANDBOX_API' | 'SIMULASI_LOKAL'
  expiredAt: number

  constructor(
    idTransaksi: string,
    nominal: number,
    options?: {
      statusBayar?: StatusBayar
      snapToken?: string
      redirectUrl?: string
      midtransChannel?: string
      midtransMode?: 'SANDBOX_API' | 'SIMULASI_LOKAL'
      expiredAt?: number
    }
  ) {
    super(idTransaksi, nominal, 'MIDTRANS', options?.statusBayar ?? 'BELUM_BAYAR')
    this.snapToken = options?.snapToken
    this.redirectUrl = options?.redirectUrl
    this.midtransChannel = options?.midtransChannel
    this.midtransMode = options?.midtransMode ?? 'SIMULASI_LOKAL'
    this.expiredAt = options?.expiredAt ?? Date.now() + 15 * 60 * 1000
  }

  override prosesBayar(): HasilProsesBayar {
    return {
      instruksi:
        'Selesaikan pembayaran melalui Midtrans Snap (GoPay, QRIS, Virtual Account, atau Kartu Kredit). Status pesanan otomatis terkonfirmasi lunas.',
      kodeReferensi: this.snapToken || this.idTransaksi,
      otomatisTerkonfirmasi: true,
    }
  }

  override verifikasiStatus(): StatusBayar {
    if (this.statusBayar === 'BELUM_BAYAR' && Date.now() > this.expiredAt) {
      this.statusBayar = 'KEDALUWARSA'
    }
    return this.statusBayar
  }

  setSnapSession(payload: {
    snapToken: string
    redirectUrl?: string
    mode: 'SANDBOX_API' | 'SIMULASI_LOKAL'
  }): void {
    this.snapToken = payload.snapToken
    this.redirectUrl = payload.redirectUrl
    this.midtransMode = payload.mode
    this.statusBayar = 'BELUM_BAYAR'
    this.expiredAt = Date.now() + 15 * 60 * 1000
  }

  override toJSON(): PembayaranDTO {
    return {
      idTransaksi: this.idTransaksi,
      nominal: this.nominal,
      metode: this.metode,
      statusBayar: this.statusBayar,
      snapToken: this.snapToken,
      redirectUrl: this.redirectUrl,
      midtransChannel: this.midtransChannel,
      midtransMode: this.midtransMode,
      expiredAt: this.expiredAt,
    }
  }
}

export function hydratePembayaran(dto: PembayaranDTO): Pembayaran {
  if (dto.metode === 'QRIS') {
    return new PembayaranQRIS(
      dto.idTransaksi,
      dto.nominal,
      dto.qrisPayload,
      dto.statusBayar,
      dto.expiredAt
    )
  }
  if (dto.metode === 'MIDTRANS') {
    return new PembayaranMidtrans(dto.idTransaksi, dto.nominal, {
      statusBayar: dto.statusBayar,
      snapToken: dto.snapToken,
      redirectUrl: dto.redirectUrl,
      midtransChannel: dto.midtransChannel,
      midtransMode: dto.midtransMode,
      expiredAt: dto.expiredAt,
    })
  }
  return new PembayaranKasir(
    dto.idTransaksi,
    dto.nominal,
    dto.kodeBayar || dto.idTransaksi,
    dto.statusBayar
  )
}
