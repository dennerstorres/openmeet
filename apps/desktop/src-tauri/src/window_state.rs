//! F05-02: the main window opens where it was left. Only the core reads or writes this; the page gets no command for it.
use std::path::PathBuf;
use std::sync::Mutex;

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager, PhysicalPosition, PhysicalSize, Runtime, WebviewWindow, WindowEvent};

/// First opening, in logical pixels. A smaller screen shrinks it.
pub const DEFAULT_SIZE: (f64, f64) = (1280.0, 800.0);

/// Below this the stored size is not a window anyone used, so the file is ignored.
const MIN_SIDE: i64 = 200;
/// Height of the strip that must stay reachable to drag the window.
const TITLE_STRIP: i64 = 32;
/// Windows parks a minimized window at -32000.
const PARKED: i64 = -30_000;

/// Outer rectangle in physical pixels, on the virtual desktop.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
struct Rect {
    x: i64,
    y: i64,
    width: i64,
    height: i64,
}

impl Rect {
    fn overlap(&self, other: &Rect) -> i64 {
        let width = (self.x + self.width).min(other.x + other.width) - self.x.max(other.x);
        let height = (self.y + self.height).min(other.y + other.height) - self.y.max(other.y);
        if width > 0 && height > 0 { width * height } else { 0 }
    }

    fn sane(&self) -> bool {
        let limit = 100_000;
        (MIN_SIDE..limit).contains(&self.width) && (MIN_SIDE..limit).contains(&self.height) && self.x.abs() < limit && self.y.abs() < limit
    }

    fn distance(&self, other: &Rect) -> i64 {
        let gap = |start: i64, size: i64, low: i64, length: i64| (low - (start + size)).max(start - (low + length)).max(0);
        gap(self.x, self.width, other.x, other.width) + gap(self.y, self.height, other.y, other.height)
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
struct Saved {
    /// Bounds while not maximized, so "restore" goes back to them.
    bounds: Rect,
    maximized: bool,
}

/// What the window looked like when an event arrived.
struct Seen {
    bounds: Rect,
    maximized: bool,
    fullscreen: bool,
}

fn parse(text: &str) -> Option<Saved> {
    serde_json::from_str::<Saved>(text).ok().filter(|saved| saved.bounds.sane())
}

/// Nine tenths of the window and of its title strip are on some screen. The slack is for the invisible Windows border.
fn reachable(bounds: &Rect, areas: &[Rect]) -> bool {
    let strip = Rect { height: TITLE_STRIP, ..*bounds };
    let shown = |rect: &Rect| areas.iter().map(|area| rect.overlap(area)).sum::<i64>() * 10 >= rect.width * rect.height * 9;
    shown(bounds) && shown(&strip)
}

/// Keeps reachable bounds as they are; otherwise moves them into the closest screen, shrinking if needed.
fn place(bounds: Rect, areas: &[Rect]) -> Rect {
    if areas.is_empty() || reachable(&bounds, areas) {
        return bounds;
    }
    let Some(area) = areas.iter().max_by_key(|area| (bounds.overlap(area), -bounds.distance(area))) else {
        return bounds;
    };
    let width = bounds.width.min(area.width);
    let height = bounds.height.min(area.height);
    Rect {
        x: bounds.x.clamp(area.x, area.x + area.width - width),
        y: bounds.y.clamp(area.y, area.y + area.height - height),
        width,
        height,
    }
}

fn centered(width: i64, height: i64, area: &Rect) -> Rect {
    let width = width.min(area.width);
    let height = height.min(area.height);
    Rect { x: area.x + (area.width - width) / 2, y: area.y + (area.height - height) / 2, width, height }
}

/// The state after an event. Minimized, full screen and the half-way step of maximizing never replace the normal bounds.
fn observe(current: Option<Saved>, seen: &Seen, areas: &[Rect]) -> Option<Saved> {
    let bounds = seen.bounds;
    if seen.fullscreen || bounds.x <= PARKED || bounds.y <= PARKED || !bounds.sane() {
        return current;
    }
    if seen.maximized {
        return Some(Saved { bounds: current.map_or(bounds, |saved| saved.bounds), maximized: true });
    }
    // Windows moves the window before it reports the maximized size: the frame already passes every edge of the screen.
    let covers = |area: &Rect| {
        bounds.x < area.x && bounds.y < area.y && bounds.x + bounds.width > area.x + area.width && bounds.y + bounds.height > area.y + area.height
    };
    if areas.iter().any(covers) {
        return current;
    }
    Some(Saved { bounds, maximized: false })
}

#[derive(Default)]
struct Tracked {
    current: Option<Saved>,
    written: Option<Saved>,
}

#[derive(Default)]
pub struct WindowMemory(Mutex<Tracked>);

fn path<R: Runtime>(app: &AppHandle<R>) -> Option<PathBuf> {
    let directory = app.path().app_data_dir().ok()?;
    std::fs::create_dir_all(&directory).ok()?;
    Some(directory.join("window.json"))
}

fn areas<R: Runtime>(window: &WebviewWindow<R>) -> Vec<Rect> {
    window.available_monitors().unwrap_or_default().iter().map(area_of).collect()
}

fn area_of(monitor: &tauri::Monitor) -> Rect {
    let area = monitor.work_area();
    Rect { x: area.position.x.into(), y: area.position.y.into(), width: area.size.width.into(), height: area.size.height.into() }
}

fn bounds_of<R: Runtime>(window: &WebviewWindow<R>) -> tauri::Result<Rect> {
    let position = window.outer_position()?;
    let size = window.outer_size()?;
    Ok(Rect { x: position.x.into(), y: position.y.into(), width: size.width.into(), height: size.height.into() })
}

/// `set_size` takes the inside of the window, so the frame is measured after the move, on the target screen's scale.
fn apply<R: Runtime>(window: &WebviewWindow<R>, target: Rect) -> tauri::Result<()> {
    window.set_position(PhysicalPosition::new(target.x as i32, target.y as i32))?;
    let outer = window.outer_size()?;
    let inner = window.inner_size()?;
    let side = |target: i64, outer: u32, inner: u32| (target - i64::from(outer.saturating_sub(inner))).max(1) as u32;
    window.set_size(PhysicalSize::new(side(target.width, outer.width, inner.width), side(target.height, outer.height, inner.height)))
}

/// Called with the window still hidden. A maximized window only becomes one when it is shown, so the tray start stays hidden.
pub fn restore<R: Runtime>(window: &WebviewWindow<R>) -> tauri::Result<()> {
    let app = window.app_handle();
    let saved = path(app).and_then(|file| std::fs::read_to_string(file).ok()).and_then(|text| parse(&text));
    let areas = areas(window);
    let target = match saved {
        Some(saved) => Some(place(saved.bounds, &areas)),
        None => {
            let bounds = bounds_of(window)?;
            let primary = window.primary_monitor()?.as_ref().map(area_of);
            primary.or(areas.first().copied()).map(|area| centered(bounds.width, bounds.height, &area))
        }
    };
    if let Some(target) = target {
        apply(window, target)?;
        if let Ok(mut tracked) = app.state::<WindowMemory>().0.lock() {
            tracked.current = Some(Saved { bounds: target, maximized: saved.is_some_and(|saved| saved.maximized) });
        }
    }
    if saved.is_some_and(|saved| saved.maximized) {
        window.maximize()?;
    }
    Ok(())
}

pub fn watch<R: Runtime>(window: &WebviewWindow<R>) {
    let host = window.clone();
    window.on_window_event(move |event| match event {
        WindowEvent::Moved(_) | WindowEvent::Resized(_) => track(&host),
        // Leaving the window covers the tray menu, which is the only way to quit.
        WindowEvent::Focused(false) | WindowEvent::CloseRequested { .. } => save(host.app_handle()),
        _ => {}
    });
}

fn track<R: Runtime>(window: &WebviewWindow<R>) {
    // A hidden window has nothing the person chose.
    if !window.is_visible().unwrap_or(false) {
        return;
    }
    let (Ok(bounds), Ok(maximized)) = (bounds_of(window), window.is_maximized()) else {
        return;
    };
    let seen = Seen { bounds, maximized, fullscreen: window.is_fullscreen().unwrap_or(false) };
    let areas = areas(window);
    if let Ok(mut tracked) = window.app_handle().state::<WindowMemory>().0.lock() {
        tracked.current = observe(tracked.current, &seen, &areas);
    }
}

/// Failing to write only means the next opening uses the previous place.
pub fn save<R: Runtime>(app: &AppHandle<R>) {
    let state = app.state::<WindowMemory>();
    let Ok(mut tracked) = state.0.lock() else {
        return;
    };
    if tracked.current.is_none() || tracked.current == tracked.written {
        return;
    }
    let (Some(file), Ok(body)) = (path(app), serde_json::to_vec(&tracked.current)) else {
        return;
    };
    if std::fs::write(file, body).is_ok() {
        tracked.written = tracked.current;
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const MAIN: Rect = Rect { x: 0, y: 0, width: 1920, height: 1040 };
    const LEFT: Rect = Rect { x: -1920, y: 0, width: 1920, height: 1040 };

    fn rect(x: i64, y: i64, width: i64, height: i64) -> Rect {
        Rect { x, y, width, height }
    }

    fn seen(bounds: Rect, maximized: bool) -> Seen {
        Seen { bounds, maximized, fullscreen: false }
    }

    #[test]
    fn a_window_in_view_reopens_exactly_where_it_was() {
        // Middle, snapped to the left half with the invisible border, on the second screen, and across both.
        for bounds in [rect(300, 120, 1000, 700), rect(-7, 0, 974, 1047), rect(-1500, 50, 1200, 800), rect(-400, 50, 900, 700)] {
            assert_eq!(place(bounds, &[MAIN, LEFT]), bounds);
        }
    }

    #[test]
    fn a_removed_screen_brings_the_window_back_with_its_size() {
        assert_eq!(place(rect(-1500, 50, 1200, 800), &[MAIN]), rect(0, 50, 1200, 800));
        assert_eq!(place(rect(5000, 3000, 1200, 800), &[MAIN]), rect(720, 240, 1200, 800));
    }

    #[test]
    fn a_window_larger_than_the_screen_shrinks_to_it() {
        assert_eq!(place(rect(-2500, -900, 2500, 1400), &[MAIN]), MAIN);
    }

    #[test]
    fn a_title_bar_above_the_screen_is_brought_down() {
        assert_eq!(place(rect(100, -60, 1000, 800), &[MAIN]), rect(100, 0, 1000, 800));
    }

    #[test]
    fn the_closest_screen_wins_when_none_shows_the_window() {
        assert_eq!(place(rect(-5000, 0, 800, 600), &[MAIN, LEFT]).x, -1920);
    }

    #[test]
    fn without_a_screen_list_the_bounds_stay() {
        assert_eq!(place(rect(10, 10, 800, 600), &[]), rect(10, 10, 800, 600));
    }

    #[test]
    fn the_first_opening_is_centered_and_fits_a_small_screen() {
        assert_eq!(centered(1294, 837, &MAIN), rect(313, 101, 1294, 837));
        assert_eq!(centered(1294, 837, &rect(0, 0, 1280, 680)), rect(0, 0, 1280, 680));
    }

    #[test]
    fn maximizing_keeps_the_normal_bounds() {
        let normal = observe(None, &seen(rect(300, 120, 1000, 700), false), &[MAIN]);
        let full = rect(-8, -8, 1936, 1056);
        // The move arrives before the window says it is maximized.
        let moved = observe(normal, &seen(full, false), &[MAIN]);
        assert_eq!(moved, normal);
        let maximized = observe(moved, &seen(full, true), &[MAIN]);
        assert_eq!(maximized, Some(Saved { bounds: rect(300, 120, 1000, 700), maximized: true }));
        let restored = observe(maximized, &seen(rect(300, 120, 1000, 700), false), &[MAIN]);
        assert_eq!(restored, normal);
    }

    #[test]
    fn minimized_and_full_screen_change_nothing() {
        let maximized = Some(Saved { bounds: rect(300, 120, 1000, 700), maximized: true });
        assert_eq!(observe(maximized, &seen(rect(-32000, -32000, 160, 28), false), &[MAIN]), maximized);
        assert_eq!(observe(maximized, &Seen { bounds: rect(0, 0, 1920, 1080), maximized: false, fullscreen: true }, &[MAIN]), maximized);
    }

    #[test]
    fn a_broken_file_counts_as_the_first_opening() {
        for text in ["", "{}", "null", r#"{"bounds":{"x":0,"y":0,"width":0,"height":600},"maximized":false}"#] {
            assert_eq!(parse(text), None, "{text}");
        }
        let saved = Saved { bounds: rect(-7, 0, 974, 1047), maximized: true };
        assert_eq!(parse(&serde_json::to_string(&saved).expect("json")), Some(saved));
    }
}
