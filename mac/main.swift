import AppKit
import WebKit

/* Слайм для Mac. Игра лежит внутри программы, интернет не нужен.
   Один и тот же WebView живёт то в обычном окне, то в прозрачном слое поверх экрана */

final class Overlay: NSPanel {
    override var canBecomeKey: Bool { false }
    override var canBecomeMain: Bool { false }
}
/* Первое нажатие по неактивному окну тоже доходит до слайма */
final class Pad: WKWebView {
    override func acceptsFirstMouse(for event: NSEvent?) -> Bool { true }
}

final class App: NSObject, NSApplicationDelegate, NSWindowDelegate, WKScriptMessageHandler, WKUIDelegate {
    var web: Pad!, home: NSWindow!, sky: Overlay?, bar: NSStatusItem!, timer: Timer?, asking = false
    var free: Bool { sky != nil }

    func applicationDidFinishLaunching(_ n: Notification) {
        let c = WKWebViewConfiguration()
        c.userContentController.add(self, name: "slime"); c.mediaTypesRequiringUserActionForPlayback = []
        web = Pad(frame: .zero, configuration: c); web.uiDelegate = self; web.setValue(false, forKey: "drawsBackground")
        home = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1100, height: 760), styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
        home.title = "Слайм"; home.minSize = NSSize(width: 380, height: 560); home.isReleasedWhenClosed = false; home.delegate = self; home.center(); home.setFrameAutosaveName("home")
        toHome(); makeMenus()
        let page = Bundle.main.resourceURL!.appendingPathComponent("game/index.html")
        web.loadFileURL(page, allowingReadAccessTo: page.deletingLastPathComponent())
        NotificationCenter.default.addObserver(self, selector: #selector(fit), name: NSApplication.didChangeScreenParametersNotification, object: nil)
    }

    func seat(_ w: NSWindow) { web.removeFromSuperview(); let v = w.contentView!; web.frame = v.bounds; web.autoresizingMask = [.width, .height]; v.addSubview(web) }
    func toHome() { seat(home); home.makeKeyAndOrderFront(nil); home.makeFirstResponder(web); NSApp.activate(ignoringOtherApps: true) }

    @objc func goOut() {
        if free { return }
        web.evaluateJavaScript("!(gameOn || cup)") { ok, _ in
            guard ok as? Bool == true, !self.free, let screen = self.home.screen ?? NSScreen.main else { return }
            let p = Overlay(contentRect: screen.visibleFrame, styleMask: [.borderless, .nonactivatingPanel], backing: .buffered, defer: false)
            p.isOpaque = false; p.backgroundColor = .clear; p.hasShadow = false; p.level = .floating; p.hidesOnDeactivate = false; p.ignoresMouseEvents = true; p.isReleasedWhenClosed = false
            p.collectionBehavior = [.canJoinAllSpaces, .stationary, .fullScreenAuxiliary]
            self.sky = p; self.seat(p); p.orderFrontRegardless(); self.home.orderOut(nil); self.makeMenus()
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) { self.web.evaluateJavaScript("enterDesk('free')") }
            self.timer = Timer.scheduledTimer(withTimeInterval: 1 / 30, repeats: true) { _ in self.watch() }
        }
    }
    @objc func goHome() {
        guard let p = sky else { home.makeKeyAndOrderFront(nil); NSApp.activate(ignoringOtherApps: true); return }
        timer?.invalidate(); timer = nil; sky = nil; toHome(); p.orderOut(nil); makeMenus()
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) { self.web.evaluateJavaScript("leaveDesk()") }
    }
    @objc func fit() { if let p = sky, let s = p.screen ?? NSScreen.main { p.setFrame(s.visibleFrame, display: true) } }

    /* Слайм следит за мышью по всему экрану, а нажатия мимо него уходят другим окнам */
    func watch() {
        guard let p = sky, !asking else { return }
        let m = NSEvent.mouseLocation, f = p.frame; asking = true
        web.evaluateJavaScript("deskMouse(\(m.x - f.minX), \(f.maxY - m.y))") { hit, _ in self.asking = false; if let p = self.sky { let through = hit as? Bool != true; if p.ignoresMouseEvents != through { p.ignoresMouseEvents = through } } }
    }

    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) { if m.body as? String == "desk" { goOut() } }
    @objc func cookie() { web.evaluateJavaScript("deskGive('cookie')") }
    @objc func ball() { web.evaluateJavaScript("deskGive('ball')") }
    @objc func mute() { web.evaluateJavaScript("setMuted(!muted)") }

    func item(_ t: String, _ a: Selector, _ k: String = "") -> NSMenuItem { let i = NSMenuItem(title: t, action: a, keyEquivalent: k); if a != #selector(NSApplication.terminate(_:)) && a != #selector(NSWindow.performClose(_:)) { i.target = self }; return i }
    func makeMenus() {
        let main = NSMenu(), head = NSMenuItem(), sub = NSMenu(); main.addItem(head); head.submenu = sub
        sub.addItem(free ? item("Вернуть домой", #selector(goHome), "d") : item("Выпустить на экран", #selector(goOut), "d")); sub.addItem(item("Закрыть окно", #selector(NSWindow.performClose(_:)), "w")); sub.addItem(.separator()); sub.addItem(item("Выйти", #selector(NSApplication.terminate(_:)), "q")); NSApp.mainMenu = main
        if bar == nil { bar = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength); let i = NSApp.applicationIconImage.copy() as! NSImage; i.size = NSSize(width: 18, height: 18); bar.button?.image = i; bar.button?.setAccessibilityLabel("Слайм") }
        let m = NSMenu(); if free { m.addItem(item("Вернуть домой", #selector(goHome))); m.addItem(.separator()); m.addItem(item("Дать печенье", #selector(cookie))); m.addItem(item("Дать мячик", #selector(ball))) } else { m.addItem(item("Открыть игру", #selector(goHome))); m.addItem(item("Выпустить на экран", #selector(goOut))) }
        m.addItem(item("Звук вкл/выкл", #selector(mute))); m.addItem(.separator()); m.addItem(item("Выйти", #selector(NSApplication.terminate(_:)))); bar.menu = m
    }
    func applicationShouldHandleReopen(_ s: NSApplication, hasVisibleWindows v: Bool) -> Bool { goHome(); return true }
    func applicationShouldTerminate(_ s: NSApplication) -> NSApplication.TerminateReply { web.evaluateJavaScript("remember()") { _, _ in s.reply(toApplicationShouldTerminate: true) }; return .terminateLater }
}

let app = NSApplication.shared, delegate = App()
app.delegate = delegate; app.setActivationPolicy(.regular); app.run()
