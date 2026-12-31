<?php

namespace App\Http\Controllers;

use App\Dokumen\Perubahan;
use App\Models\AkunMember;
use App\Models\Member;
use App\Models\PermintaanAkun;
use App\Models\TautanMember;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/** Persetujuan akun, daftar staf (admin), serta login dan tautan pribadi member. */
class AkunController extends Controller
{
    /** Permintaan Staff hanya terlihat oleh admin. */
    public function permintaan(Request $r): JsonResponse
    {
        return response()->json(PermintaanAkun::with('user:id,email')->where('ditolak', false)
            ->when(! $r->user()->admin(), fn ($q) => $q->where('jenis', 'member'))
            ->oldest()->limit(300)->get()
            ->map(fn ($p) => ['user_id' => $p->user_id, 'email' => $p->user->email, 'jenis' => $p->jenis, 'dibuat' => $p->created_at->toIso8601String()]));
    }

    public function tolak(Request $r, User $user): JsonResponse
    {
        $user->permintaan()->when(! $r->user()->admin(), fn ($q) => $q->where('jenis', 'member'))->update(['ditolak' => true]);
        Perubahan::catat('permintaan_akun');

        return response()->json('ok');
    }

    public function staf(): JsonResponse
    {
        return response()->json(User::whereNotNull('peran')->orderBy('email')->get(['id', 'email', 'peran']));
    }

    public function tambahStaf(Request $r): JsonResponse
    {
        $user = $this->cari($r);
        if (! $user) {
            return response()->json('tidak_ada');
        }
        if ($user->staf()) {
            return response()->json('sudah');
        }
        DB::transaction(function () use ($user) {
            $user->akunMember()->delete();
            $user->jadikan('staf');
        });
        Perubahan::catat('permintaan_akun');

        return response()->json('ok');
    }

    public function hapusStaf(Request $r, User $user): JsonResponse
    {
        abort_if($user->is($r->user()), 403);
        $user->forceFill(['peran' => null])->save();

        return response()->json('ok');
    }

    /** Member yang sudah punya akun, supaya tidak ditawarkan lagi. */
    public function terhubung(): JsonResponse
    {
        return response()->json(AkunMember::pluck('member_id'));
    }

    public function akunMember(Member $member): JsonResponse
    {
        return response()->json(['email' => $member->akun?->user->email ?? '']);
    }

    public function hubungkan(Request $r, string $member): JsonResponse
    {
        if (! Member::whereKey($member)->exists()) {
            return response()->json('member_tidak_ada');
        }
        $user = $this->cari($r);
        $kode = match (true) {
            ! $user => 'tidak_ada',
            $user->staf() => 'staf',
            $user->akunMember()->where('member_id', '<>', $member)->exists() => 'dipakai',
            default => 'ok',
        };
        if ($kode === 'ok') {
            DB::transaction(function () use ($user, $member) {
                AkunMember::where('member_id', $member)->delete();
                AkunMember::create(['user_id' => $user->id, 'member_id' => $member]);
                $user->permintaan()->delete();
            });
            Perubahan::catat('permintaan_akun');
        }

        return response()->json($kode);
    }

    public function putuskan(string $member): JsonResponse
    {
        AkunMember::where('member_id', $member)->delete();

        return response()->json('ok');
    }

    /** Memberi kode yang sudah ada, atau membuat baru. baru=true mengganti kode sehingga tautan lama mati. */
    public function tautan(Request $r, string $member): JsonResponse
    {
        if (! Member::whereKey($member)->exists()) {
            return response()->json(null);
        }
        $baru = ['kode' => bin2hex(random_bytes(16)), 'dibuat_oleh' => $r->user()->id];
        $tautan = TautanMember::createOrFirst(['member_id' => $member], $baru);
        if ($r->boolean('baru') && ! $tautan->wasRecentlyCreated) {
            $tautan->update($baru);
        }

        return response()->json($tautan->kode);
    }

    public function cabutTautan(string $member): JsonResponse
    {
        TautanMember::where('member_id', $member)->delete();

        return response()->json('ok');
    }

    private function cari(Request $r): ?User
    {
        $email = $r->validate(['email' => 'required|string|max:255'])['email'];

        return User::where('email', mb_strtolower(trim($email)))->first();
    }
}
