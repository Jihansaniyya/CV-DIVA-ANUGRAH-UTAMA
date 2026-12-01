<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;

/**
 * Laporan Excel kini langsung dikirim sebagai unduhan dan tidak disimpan di server, sehingga riwayat
 * dokumen laporan tidak dibutuhkan lagi. Berkas laporan lama di storage ikut dihapus karena tidak ada
 * lagi yang merujuknya; laporan selalu dapat dibuat ulang dari data progres.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::dropIfExists('report_documents');
        Storage::disk('public')->deleteDirectory('reports');
    }

    public function down(): void
    {
        Schema::create('report_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->enum('tipe_laporan', ['MINGGUAN', 'BULANAN', 'AKHIR']);
            $table->enum('format', ['EXCEL', 'WORD']);
            $table->date('periode_mulai')->nullable();
            $table->date('periode_selesai')->nullable();
            $table->string('file_path');
            $table->string('file_name');
            $table->timestamp('digenerate_pada');
            $table->timestamps();

            $table->index(['project_id', 'tipe_laporan']);
        });
    }
};
