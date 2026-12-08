<?php

namespace App\Services;

/**
 * Batas unggah foto progres yang divalidasi Laravel dan ditampilkan di form progres.
 *
 * Angka diambil dari config/progres.php, tidak dari php.ini, sehingga batas yang tertulis di halaman
 * selalu sama dengan aturan validasi (bawaan 2 MB per foto). php.ini harus diatur lebih longgar
 * (`upload_max_filesize` > foto_maks_kb, `post_max_size` > total_maks_kb) agar berkas yang terlalu
 * besar tetap sampai ke Laravel dan ditolak dengan pesan yang jelas.
 */
class UploadLimitService
{
    /** Ukuran maksimal satu foto (KB). */
    public function fotoMaksKb(): int
    {
        return max((int) config('progres.foto_maks_kb', 2048), 1);
    }

    /** Jumlah foto maksimal per pengiriman. */
    public function fotoMaksJumlah(): int
    {
        return max((int) config('progres.foto_maks_jumlah', 10), 1);
    }

    /** Jumlah baris pekerjaan maksimal per laporan progres. */
    public function pekerjaanMaks(): int
    {
        return max((int) config('progres.pekerjaan_maks', 10), 1);
    }

    /** Jumlah kendala maksimal per laporan progres. */
    public function kendalaMaks(): int
    {
        return max((int) config('progres.kendala_maks', 5), 1);
    }

    /** Total ukuran foto dalam satu pengiriman (KB). 0 = tanpa batas. */
    public function totalMaksKb(): int
    {
        return max((int) config('progres.total_maks_kb', 20480), 0);
    }

    /** @return array{foto_maks_kb:int,foto_maks_jumlah:int,total_maks_kb:int,pekerjaan_maks:int,kendala_maks:int} */
    public function ringkasan(): array
    {
        return [
            'foto_maks_kb' => $this->fotoMaksKb(),
            'foto_maks_jumlah' => $this->fotoMaksJumlah(),
            'total_maks_kb' => $this->totalMaksKb(),
            'pekerjaan_maks' => $this->pekerjaanMaks(),
            'kendala_maks' => $this->kendalaMaks(),
        ];
    }

    /** Contoh: 2048 -> "2 MB", 512 -> "512 KB". */
    public static function label(int $kb): string
    {
        return $kb >= 1024
            ? rtrim(rtrim(number_format($kb / 1024, 1, ',', '.'), '0'), ',').' MB'
            : $kb.' KB';
    }
}
