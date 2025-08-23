<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UserMetaData extends Model
{
    protected $fillable = [
        "user_id",
        "accountType",
        "businessName",
        "businessSize",
        "individualBrandName",
        "individualBrandCategory",
    ];
}
