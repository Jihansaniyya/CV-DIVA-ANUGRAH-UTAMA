<?php

return [

    /*
    | Batas unggah foto bukti progres.
    |
    | Nilai di sini adalah satu-satunya sumber batas yang divalidasi Laravel dan ditampilkan di form
    | (lihat UploadLimitService). `upload_max_filesize` dan `post_max_size` di php.ini sengaja dibuat
    | lebih longgar (mis. 3M dan 25M) agar penolakan selalu datang dari validasi Laravel dengan pesan
    | yang jelas, bukan dari PHP yang membuang berkas sebelum sampai ke aplikasi.
    */

    'foto_maks_kb' => (int) env('PROGRES_FOTO_MAKS_KB', 2048),

    'foto_maks_jumlah' => (int) env('PROGRES_FOTO_MAKS_JUMLAH', 10),

    /* Total ukuran foto dalam satu pengiriman (KB); bawaan 10 foto x 2 MB. Harus di bawah post_max_size. */

    'total_maks_kb' => (int) env('PROGRES_TOTAL_MAKS_KB', 20480),

    /*
    | Jumlah baris pekerjaan maksimal dalam satu laporan progres. Setiap baris wajib memiliki minimal
    | satu foto bukti saat dikirim, jadi nilai ini sebaiknya tidak melebihi `foto_maks_jumlah`.
    */

    'pekerjaan_maks' => (int) env('PROGRES_PEKERJAAN_MAKS', 10),

    /*
    | Jumlah kendala maksimal dalam satu laporan progres. Satu kendala boleh mencakup beberapa pekerjaan;
    | yang dihitung adalah kendala dengan isian (jenis, uraian, tindak lanjut) yang berbeda.
    */

    'kendala_maks' => (int) env('PROGRES_KENDALA_MAKS', 5),

];
