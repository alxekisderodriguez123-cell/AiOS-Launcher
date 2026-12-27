# AiOS Launcher

A React + TypeScript + Tailwind CSS rewrite of the **AiOS Launcher** Android app, preserving its iOS-inspired liquid-glass design, lavender palette, Spanish interface copy, and core launcher behavior.

## Ported Features

- **Home Screen (`HomeScreen`)**: Live clock (`HH:mm`), formatted Spanish date, translucent calendar widget, soft lavender radial-gradient wallpaper, and a paged 4-column app grid (16 apps per page) with swipe and arrow navigation plus page indicator dots.
- **Liquid Glass Dock (`LiquidDock`)**: Floating 4-slot translucent dock persisted in `localStorage`, populated by default with Phone, Messages, Chrome, and Camera.
- **Searchable App Library (`AppLibraryScreen`)**: Full alphabetical grid of all apps with instant case-insensitive search, result counter, and empty states.
- **App Context Menu (`AppContextMenu`)**: Long-press (touch) or right-click (desktop) any app icon to reorder (`Mover antes` / `Mover después`), pin or remove from the dock (up to 4 apps), hide/show apps, or view app details.
- **Persistent Launcher Store (`LauncherStore`)**: Mirrors Android `SharedPreferences` (`aios_launcher_preferences`) using `localStorage` for `desktop_order`, `dock_apps`, and `hidden_apps`.

## Development

```bash
npm install
npm run dev
```

Runs on `http://0.0.0.0:3000`. Build for production with `npm run build` and type-check with `npm run lint`.

## Web Limitations & Differences

- **Installed Apps Catalog**: Web browsers cannot query native Android packages via `PackageManager`, so `AppRepository` provides a representative catalog of 26 apps using the original package identifiers (including the exact default dock packages).
- **App Launching**: Tapping an app displays a lightweight preview overlay with the app icon, name, and package name instead of launching an Android `Intent`.
- **App Info**: Selecting *Información de aplicación* opens an in-app details modal instead of Android's system `Settings.ACTION_APPLICATION_DETAILS_SETTINGS`.
- **Unhiding Apps**: The original context menu only included *Ocultar aplicación*; in this web rewrite, hidden apps remain visible (dimmed) inside the Library and can be restored via *Mostrar aplicación*.
- **Default Launcher Role**: Android's `RoleManager.ROLE_HOME` prompt is omitted as it has no web equivalent.
