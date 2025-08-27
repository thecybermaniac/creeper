<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\Chatbot;
use App\Models\Organization;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Illuminate\Support\Str;

class OrganizationsController extends Controller
{
    public function render(Request $request)
    {
        $query = Organization::where('user_id', Auth::id())->with('chatbots');
        if ($request->filled('search')) {
            $query->where('name', 'ilike', '%' . $request->search . '%');
        }

        $organizations = $query->get();
        return Inertia::render("dashboard/organizations/page", [
            "organizations" => $organizations,
            'filters' => $request->only('search'),
        ]);
    }

    public function createView()
    {
        return Inertia::render("dashboard/organizations/create");
    }

    public function create(Request $request)
    {
        $request->validate([
            "organizationName" => "required|string|max:255",
            "organizationDescription" => "nullable|string|max:1000",
        ]);

        $organization_slug = Str::random();
        Organization::create([
            "user_id" => Auth::id(),
            "name" => $request->organizationName,
            "slug" => $organization_slug,
            "description" => $request->organizationDescription,
            "subscriptionPlan" => "Free Plan"
        ]);

        return redirect()->route("dashboard.organizations");
    }
}
