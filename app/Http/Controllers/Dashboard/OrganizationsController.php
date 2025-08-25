<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;

class OrganizationsController extends Controller
{
    public function render() {
        return Inertia::render("dashboard/organizations/page");
    }
}
