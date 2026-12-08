<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Cuaca tidak lagi dicatat di tingkat laporan progres. Kondisi cuaca yang menghambat pekerjaan tetap
 * dicatat sebagai kendala dengan jenis_kendala CUACA pada progress_issues.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('progress_reports', 'cuaca')) {
            Schema::table('progress_reports', function (Blueprint $table) {
                $table->dropColumn('cuaca');
            });
        }
    }

    public function down(): void
    {
        if (! Schema::hasColumn('progress_reports', 'cuaca')) {
            Schema::table('progress_reports', function (Blueprint $table) {
                $table->string('cuaca', 50)->nullable()->after('lokasi');
            });
        }
    }
};
