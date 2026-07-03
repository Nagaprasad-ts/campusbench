<?php

use App\Http\Controllers\Admin\GlobalLayoutController;
use App\Http\Controllers\Admin\MediaController;
use App\Http\Controllers\Admin\MediaFolderController;
use App\Http\Controllers\Admin\MenuController;
use App\Http\Controllers\Admin\MenuItemController;
use App\Http\Controllers\Admin\PageController;
use App\Http\Controllers\Admin\RoleController;
use App\Http\Controllers\Admin\UserController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified', 'permission:pages.view'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function (): void {
        // Pages
        Route::resource('pages', PageController::class);
        Route::post('pages/{page}/publish', [PageController::class, 'publish'])
            ->name('pages.publish')
            ->middleware('permission:pages.publish');
        Route::post('pages/{page}/unpublish', [PageController::class, 'unpublish'])
            ->name('pages.unpublish')
            ->middleware('permission:pages.publish');
        Route::post('pages/{page}/duplicate', [PageController::class, 'duplicate'])
            ->name('pages.duplicate')
            ->middleware('permission:pages.create');

        // Media
        Route::get('media', [MediaController::class, 'index'])->name('media.index')->middleware('permission:media.view');
        Route::post('media', [MediaController::class, 'store'])->name('media.store')->middleware('permission:media.upload');
        Route::post('media/bulk-move', [MediaController::class, 'bulkMove'])->name('media.bulk-move')->middleware('permission:media.upload');
        Route::patch('media/{media}', [MediaController::class, 'update'])->name('media.update')->middleware('permission:media.upload');
        Route::delete('media/{media}', [MediaController::class, 'destroy'])->name('media.destroy')->middleware('permission:media.delete');

        // Media folders
        Route::post('media-folders', [MediaFolderController::class, 'store'])->name('media-folders.store')->middleware('permission:media.upload');
        Route::patch('media-folders/{mediaFolder}', [MediaFolderController::class, 'update'])->name('media-folders.update')->middleware('permission:media.upload');
        Route::delete('media-folders/{mediaFolder}', [MediaFolderController::class, 'destroy'])->name('media-folders.destroy')->middleware('permission:media.delete');

        // Users
        Route::get('users', [UserController::class, 'index'])->name('users.index')->middleware('permission:users.manage');
        Route::get('users/create', [UserController::class, 'create'])->name('users.create')->middleware('permission:users.manage');
        Route::post('users', [UserController::class, 'store'])->name('users.store')->middleware('permission:users.manage');
        Route::get('users/{user}/edit', [UserController::class, 'edit'])->name('users.edit')->middleware('permission:users.manage');
        Route::patch('users/{user}', [UserController::class, 'update'])->name('users.update')->middleware('permission:users.manage');
        Route::delete('users/{user}', [UserController::class, 'destroy'])->name('users.destroy')->middleware('permission:users.manage');

        // Roles & permissions
        Route::get('roles', [RoleController::class, 'index'])->name('roles.index')->middleware('permission:roles.manage');
        Route::get('roles/create', [RoleController::class, 'create'])->name('roles.create')->middleware('permission:roles.manage');
        Route::post('roles', [RoleController::class, 'store'])->name('roles.store')->middleware('permission:roles.manage');
        Route::get('roles/{role}/edit', [RoleController::class, 'edit'])->name('roles.edit')->middleware('permission:roles.manage');
        Route::patch('roles/{role}', [RoleController::class, 'update'])->name('roles.update')->middleware('permission:roles.manage');
        Route::delete('roles/{role}', [RoleController::class, 'destroy'])->name('roles.destroy')->middleware('permission:roles.manage');

        // Global layout
        Route::get('layout', [GlobalLayoutController::class, 'edit'])->name('layout.edit')->middleware('permission:layout.manage');
        Route::post('layout', [GlobalLayoutController::class, 'update'])->name('layout.update')->middleware('permission:layout.manage');

        // Menus
        Route::resource('menus', MenuController::class)
            ->middleware('permission:menus.manage')
            ->except(['show']);

        Route::get('menus/{menu}/items', [MenuItemController::class, 'index'])
            ->name('menus.items.index')
            ->middleware('permission:menus.manage');
        Route::post('menus/{menu}/items', [MenuItemController::class, 'store'])
            ->name('menus.items.store')
            ->middleware('permission:menus.manage');
        Route::put('menus/{menu}/items/{item}', [MenuItemController::class, 'update'])
            ->name('menus.items.update')
            ->middleware('permission:menus.manage');
        Route::delete('menus/{menu}/items/{item}', [MenuItemController::class, 'destroy'])
            ->name('menus.items.destroy')
            ->middleware('permission:menus.manage');
        Route::post('menus/{menu}/items/reorder', [MenuItemController::class, 'reorder'])
            ->name('menus.items.reorder')
            ->middleware('permission:menus.manage');
    });
