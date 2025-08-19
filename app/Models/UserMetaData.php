<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UserMetaData extends Model
{
    protected $fillable = [
        "user_id",
        "subscription_plan",
        "subscription_plan_id",
    ];
}
