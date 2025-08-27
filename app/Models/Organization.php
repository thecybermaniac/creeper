<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Organization extends Model
{
    protected $fillable = [
        "user_id",
        "name",
        "slug",
        "description",
        "subscriptionPlan"
    ];

    public function chatbots()
    {
        return $this->hasMany(Chatbot::class, 'organization_id', 'id');
    }
}
