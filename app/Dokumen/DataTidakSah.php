<?php

namespace App\Dokumen;

use Symfony\Component\HttpKernel\Exception\UnprocessableEntityHttpException;

class DataTidakSah extends UnprocessableEntityHttpException
{
    public function __construct(string $pesan = 'Data tidak sah.')
    {
        parent::__construct($pesan);
    }
}
