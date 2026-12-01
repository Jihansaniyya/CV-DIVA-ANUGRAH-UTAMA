<?php

namespace App\Http\Controllers\Api;

use App\Enums\ProjectStatus;
use App\Enums\ReportType;
use App\Exports\FinalReportExport;
use App\Exports\MonthlyReportExport;
use App\Exports\WeeklyReportExport;
use App\Http\Controllers\Controller;
use App\Models\Period;
use App\Models\Project;
use App\Services\ReportService;
use App\Services\ZonaWaktu;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ReportController extends Controller
{
    public function __construct(private readonly ReportService $reports) {}

    public function weekly(Request $request): JsonResponse
    {
        [$project, $period] = $this->konteksMingguan($request);

        return response()->json(['data' => $this->reports->weekly($project, $period)]);
    }

    public function monthly(Request $request): JsonResponse
    {
        $project = $this->project($request);
        $bulanKe = $request->integer('bulan_ke', 1);

        return response()->json(['data' => $this->reports->monthly($project, $bulanKe)]);
    }

    /** Laporan akhir: rekap kondisi proyek sampai laporan progres terakhir. */
    public function final(Request $request): JsonResponse
    {
        $project = $this->project($request);

        return response()->json(['data' => $this->reports->final($project)]);
    }

    /**
     * Export laporan ke Excel (.xlsx) dan langsung dikirim sebagai unduhan. Berkas tidak disimpan di server:
     * laporan selalu dapat dibuat ulang dari data progres, jadi tidak ada berkas yang menumpuk di storage.
     */
    public function exportExcel(Request $request): BinaryFileResponse
    {
        $request->validate(['tipe' => ['required', 'in:MINGGUAN,BULANAN']], [
            'tipe.in' => 'Jenis laporan hanya Mingguan atau Bulanan.',
        ]);

        $tipe = $request->string('tipe')->toString();
        [$project, $data, $label] = $this->dataLaporan($request, $tipe);

        $export = $tipe === 'MINGGUAN' ? new WeeklyReportExport($data) : new MonthlyReportExport($data);

        return Excel::download($export, $this->namaFile($project, $tipe, $label, 'xlsx'));
    }

    /** Export laporan akhir ke Excel (.xlsx), langsung sebagai unduhan. */
    public function exportFinalExcel(Request $request): BinaryFileResponse
    {
        $project = $this->project($request);
        $data = $this->reports->final($project);

        abort_if(
            $data['laporan_terakhir'] === null,
            422,
            'Laporan Akhir belum dapat dibuat karena belum ada laporan progres yang dikirim.',
        );

        // Laporan Akhir hanya dicetak setelah seluruh pekerjaan terealisasi 100% (status proyek Selesai).
        abort_if(
            $project->status !== ProjectStatus::SELESAI,
            422,
            'Laporan Akhir hanya dapat dicetak setelah seluruh pekerjaan proyek selesai (status proyek Selesai).',
        );

        // Setiap foto diperkecil sebelum disisipkan; proyek dengan ratusan foto bisa melewati batas 30 detik bawaan PHP.
        if (function_exists('set_time_limit')) {
            @set_time_limit(300);
        }

        $namaFile = $this->namaFile($project, ReportType::AKHIR->value, 's-d-'.$data['laporan_terakhir']['nama_periode'], 'xlsx');

        return Excel::download(new FinalReportExport($data), $namaFile);
    }

    /** @return array{0:Project,1:array,2:string} Proyek, data laporan, dan label periode untuk nama berkas. */
    private function dataLaporan(Request $request, string $tipe): array
    {
        if ($tipe === 'MINGGUAN') {
            [$project, $period] = $this->konteksMingguan($request);

            return [$project, $this->reports->weekly($project, $period), 'minggu-'.$period->minggu_ke];
        }

        $project = $this->project($request);
        $bulanKe = $request->integer('bulan_ke', 1);

        return [$project, $this->reports->monthly($project, $bulanKe), 'bulan-'.$bulanKe];
    }

    /** @return array{0:Project,1:Period} */
    private function konteksMingguan(Request $request): array
    {
        $project = $this->project($request);

        $period = $request->filled('period_id')
            ? $project->periods()->findOrFail($request->integer('period_id'))
            : $project->periods()->orderBy('urutan')->first();

        abort_if($period === null, 422, 'Proyek belum memiliki periode pelaksanaan.');

        return [$project, $period];
    }

    private function project(Request $request): Project
    {
        $request->validate(['project_id' => ['required', 'exists:projects,id']]);

        $project = Project::findOrFail($request->integer('project_id'));
        $this->authorize('view', $project);

        return $project;
    }

    /** Contoh: laporan-mingguan-pembangunan-drainase-rt-11-minggu-2-20261009143000.xlsx */
    private function namaFile(Project $project, string $tipe, string $label, string $ekstensi): string
    {
        return Str::slug('laporan '.strtolower($tipe).' '.$project->nama_proyek.' '.$label).'-'.ZonaWaktu::sekarang()->format('YmdHis').'.'.$ekstensi;
    }
}
