import { api, UNGGAH_TIMEOUT_MS } from '@/lib/api'
import type { FinalReport, MonthlyReport, WeeklyReport } from '@/types'
import { AxiosError, type AxiosResponse } from 'axios'

/** Berkas laporan hasil export yang siap disimpan ke perangkat pengguna. */
export interface BerkasLaporan {
  blob: Blob
  namaFile: string
}

/** Nama berkas dari header Content-Disposition; cadangan bila header tidak terbaca. */
function namaDariHeader(respon: AxiosResponse<Blob>, cadangan: string): string {
  const header = String(respon.headers['content-disposition'] ?? '')
  const utf8 = /filename\*=UTF-8''([^;]+)/i.exec(header)?.[1]
  const biasa = /filename="?([^";]+)"?/i.exec(header)?.[1]

  return utf8 ? decodeURIComponent(utf8) : (biasa ?? cadangan)
}

/**
 * Unduh laporan sebagai berkas. Respons error dari server juga berbentuk Blob karena `responseType: 'blob'`,
 * jadi isinya diubah kembali ke JSON agar pesan error (mis. 422) tetap tampil apa adanya.
 */
async function unduh(url: string, body: object, cadangan: string): Promise<BerkasLaporan> {
  try {
    // Laporan Akhir menyisipkan seluruh foto proyek sehingga butuh waktu lebih lama dari permintaan biasa.
    const respon = await api.post<Blob>(url, body, { responseType: 'blob', timeout: UNGGAH_TIMEOUT_MS })

    return { blob: respon.data, namaFile: namaDariHeader(respon, cadangan) }
  } catch (error) {
    if (error instanceof AxiosError && error.response?.data instanceof Blob) {
      try {
        error.response.data = JSON.parse(await error.response.data.text())
      } catch {
        error.response.data = undefined
      }
    }

    throw error
  }
}

export const reportService = {
  async weekly(projectId: number, periodId?: number): Promise<WeeklyReport> {
    const { data } = await api.get<{ data: WeeklyReport }>('/reports/weekly', {
      params: { project_id: projectId, period_id: periodId },
    })

    return data.data
  },

  async monthly(projectId: number, bulanKe: number): Promise<MonthlyReport> {
    const { data } = await api.get<{ data: MonthlyReport }>('/reports/monthly', {
      params: { project_id: projectId, bulan_ke: bulanKe },
    })

    return data.data
  },

  async final(projectId: number): Promise<FinalReport> {
    const { data } = await api.get<{ data: FinalReport }>('/reports/final', {
      params: { project_id: projectId },
    })

    return data.data
  },

  exportExcel(params: ExportParams): Promise<BerkasLaporan> {
    return unduh('/reports/export/excel', params, `laporan-${params.tipe.toLowerCase()}.xlsx`)
  },

  exportFinalExcel(projectId: number): Promise<BerkasLaporan> {
    return unduh('/reports/export/final', { project_id: projectId }, 'laporan-akhir.xlsx')
  },
}

export interface ExportParams {
  tipe: 'MINGGUAN' | 'BULANAN'
  project_id: number
  period_id?: number
  bulan_ke?: number
}
