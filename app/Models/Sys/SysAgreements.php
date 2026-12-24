<?php

namespace App\Models\Sys;

use Dcat\Admin\Traits\HasDateTimeFormatter;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class SysAgreements extends Model
{
    use HasDateTimeFormatter;
    use SoftDeletes;

    protected $table = 'sys_agreements';

    protected $fillable = ['title', 'content'];

    protected function casts(): array
    {
        return [
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }
}
