<?php

namespace App\Http\Controllers;

use App\Models\Media;
use App\Models\Menu;
use App\Models\Page;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('dashboard', [
            'stats' => [
                'pages' => Page::count(),
                'pages_published' => Page::where('status', 'published')->count(),
                'media' => Media::count(),
                'users' => User::count(),
                'menus' => Menu::count(),
            ],
        ]);
    }
}
