<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('gym:admin {email? : Email admin} {--jika-belum-ada : Lewati bila admin sudah ada}')]
#[Description('Membuat admin, atau mengganti kata sandi admin yang lupa')]
class BuatAdmin extends Command
{
    public function handle(): int
    {
        if ($this->option('jika-belum-ada') && User::where('peran', 'admin')->exists()) {
            $this->info('Admin sudah ada.');

            return self::SUCCESS;
        }
        $email = mb_strtolower(trim($this->argument('email') ?? (string) $this->ask('Email admin')));
        if (validator(['email' => $email], ['email' => 'required|email|max:255'])->fails()) {
            $this->error('Email tidak valid.');

            return self::FAILURE;
        }
        $sandi = (string) $this->secret('Kata sandi baru (minimal 8 karakter, tidak terlihat saat diketik)');
        if (mb_strlen($sandi) < 8 || strlen($sandi) > 72) {
            $this->error('Kata sandi harus 8 sampai 72 karakter.');

            return self::FAILURE;
        }
        if ($sandi !== (string) $this->secret('Ulangi kata sandi')) {
            $this->error('Kedua kata sandi tidak sama.');

            return self::FAILURE;
        }
        $user = User::firstOrNew(['email' => $email]);
        $user->password = $sandi;
        $user->remember_token = null;
        $user->jadikan('admin');
        $this->info("$email sekarang admin. Silakan masuk di aplikasi.");

        return self::SUCCESS;
    }
}
