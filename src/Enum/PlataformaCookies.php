<?php

declare(strict_types=1);

namespace App\Enum;

/**
 * Redes cujos cookies o yt-dlp usa para baixar conteúdo que exige login.
 * O valor é o nome do arquivo em var/cookies/{valor}.txt.
 */
enum PlataformaCookies: string
{
    case Youtube = 'youtube';
    case Instagram = 'instagram';
    case Facebook = 'facebook';
    case Tiktok = 'tiktok';
    case X = 'x';

    public function nome(): string
    {
        return match ($this) {
            self::Youtube => 'YouTube',
            self::Instagram => 'Instagram',
            self::Facebook => 'Facebook',
            self::Tiktok => 'TikTok',
            self::X => 'X / Twitter',
        };
    }

    /**
     * @return list<string>
     */
    public function dominios(): array
    {
        return match ($this) {
            self::Youtube => ['youtube.com', 'google.com'],
            self::Instagram => ['instagram.com'],
            self::Facebook => ['facebook.com'],
            self::Tiktok => ['tiktok.com'],
            self::X => ['x.com', 'twitter.com'],
        };
    }

    /**
     * Cookie que só existe com a conta logada.
     */
    public function cookieDeSessao(): string
    {
        return match ($this) {
            self::Youtube => '__Secure-3PSID',
            self::Instagram => 'sessionid',
            self::Facebook => 'c_user',
            self::Tiktok => 'sessionid',
            self::X => 'auth_token',
        };
    }
}
